import 'dotenv/config'

import express from 'express';
import rateLimit from 'express-rate-limit';
import session from 'express-session';
import fs from "fs";
import multer from 'multer';
import passport from 'passport';
import path from 'path';
import swaggerUi from "swagger-ui-express";

import { AuthenticationCallback, AuthenticationLogout, GetAuthenticationStatus } from './controllers/AuthenticationController/AuthenticationController';
import { CreateBlogController } from './controllers/BlogController/BlogController';
import { CreateFileController } from './controllers/FileController/FileController';
import { CreateResumeController } from './controllers/ResumeController/ResumeController';
import { CreateBlogHandler } from './handlers/BlogHandler/BlogHandler';
import { CreateFileHandler } from './handlers/FileHandler/FileHandler';
import { CreateResumeHandler } from './handlers/ResumeHandler/ResumeHandler';
import { EnsureAuthenticated } from './middleware/AuthenticationMiddleware';
import { AuthenticationDatabase, BlogDatabase, ResumeDatabase, SessionsCollection } from './models/constants/MongoConstants';
import { CreateBlogRepository } from './repositories/BlogRepository/BlogRepository';
import { CreateResumeRepository } from './repositories/ResumeRepository/ResumeRepository';
import { CreateS3Service } from './services/S3Service';
import { CreateGoogleStrategy } from './utilities/factories/GoogleStrategyFactory/GoogleStrategyFactory';
import { CreateMongooseClient } from './utilities/factories/MongooseClientFactory/MongooseClientFactory';
import { CreateMongoSessionStore } from './utilities/factories/MongoSessionStoreFactory/MongoSessionStoreFactory';
import { CreateS3Client } from './utilities/factories/S3ClientFactory/S3ClientFactory';

const fileMiddleware = multer({ storage: multer.memoryStorage() });

const app = express();

// Enable trust proxy for secure cookies
app.set('trust proxy', 1);

//Determine production
const isProduction = process.env.NODE_ENV as string == "production"

// Add middleware
if (isProduction) {
    app.use("/api", rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 100,
        skip: (req) => req.path === '/health',
        standardHeaders: true,
        legacyHeaders: false,
    }));
}
app.use(express.json({ limit: "500kb" }));
app.use(session({
    secret: process.env.SESSION_SECRET as string,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
        httpOnly: true,
        secure: isProduction,
        sameSite: "lax",
        maxAge: 3600000
    },
    store: CreateMongoSessionStore(AuthenticationDatabase, SessionsCollection)
}));
app.use(passport.initialize());
app.use(passport.session());
passport.serializeUser((id, done) => {
    done(null, id);
});
passport.deserializeUser((id, done) => {
    done(null, id as string);
});

passport.use(CreateGoogleStrategy());

// Variables
const clientDistPath = path.join(__dirname, '..', '..', 'client', 'dist');
const clientDistFile = "index.html";

// Add client static files
app.use(express.static(clientDistPath));

// Swagger
if (!isProduction) {
    const openapi = JSON.parse(
        fs.readFileSync(path.join(__dirname, "..", "dist", "openapi.json"), "utf8")
    );

    app.use("/api", swaggerUi.serve);
    app.get('/api', /* #swagger.ignore = true */ swaggerUi.setup(openapi));
} else {
    app.get('/api', (_req, res) => {
        // #swagger.ignore = true
        res.json({
            name: 'Personal Website API',
        });
    });
}

// Healthcheck
app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
});

const InitializeServer = async () => {
    // Clients
    const s3Client = CreateS3Client();
    const resumeClient = await CreateMongooseClient(ResumeDatabase);
    const blogClient = await CreateMongooseClient(BlogDatabase);

    // Repositories (internal data)
    const resumeRepository = CreateResumeRepository(resumeClient);
    const blogRepository = CreateBlogRepository(blogClient);

    // Services (external data)
    const s3Service = CreateS3Service(s3Client);

    // Handlers
    const resumeHandler = CreateResumeHandler(resumeRepository);
    const blogHandler = CreateBlogHandler(blogRepository);
    const fileHandler = CreateFileHandler({
        RetrieveFile: s3Service.RetrieveFile,
        UploadFile: s3Service.UploadFile,
        DeleteFile: s3Service.DeleteFile
    });

    // Controllers
    const resumeController = CreateResumeController(resumeHandler);
    const blogController = CreateBlogController(blogHandler);
    const fileController = CreateFileController(fileHandler);

    // API paths
    // Authentication
    app.get('/api/auth/login', /* #swagger.ignore = true */ passport.authenticate('google', { scope: ['openid'] }));
    app.get('/api/auth/callback', /* #swagger.ignore = true */ passport.authenticate('google', { failureRedirect: '/' }), AuthenticationCallback);
    app.get('/api/auth/status', /* #swagger.ignore = true */ GetAuthenticationStatus);
    app.get('/api/auth/logout', /* #swagger.ignore = true */ AuthenticationLogout);

    // Resume
    app.get('/api/resume', /* #swagger.tags = ['Resume'] */ resumeController.GetResume);
    app.put('/api/resume', /* #swagger.tags = ['Resume']
        #swagger.requestBody = { required: true, content: {
            "application/json": { schema: { $ref: "#/components/schemas/ResumeRequest" } }
        } }
    */ EnsureAuthenticated, resumeController.PutResume)

    // Blog
    app.get('/api/blog', /* #swagger.tags = ['Blog'] */ blogController.GetAllBlogs);
    app.get('/api/blog/:blogId', /* #swagger.tags = ['Blog'] */ blogController.GetSpecificBlog);
    app.post('/api/blog', /* #swagger.tags = ['Blog']
        #swagger.requestBody = { required: true, content: {
            "application/json": { schema: { $ref: "#/components/schemas/MutateBlogRequest" } }
        } }
    */ EnsureAuthenticated, blogController.PostBlog);
    app.put('/api/blog/:blogId', /* #swagger.tags = ['Blog']
        #swagger.requestBody = { required: true, content: {
            "application/json": { schema: { $ref: "#/components/schemas/MutateBlogRequest" } }
        } }
    */ EnsureAuthenticated, blogController.PutBlog);
    app.delete('/api/blog/:blogId', /* #swagger.tags = ['Blog'] */ EnsureAuthenticated, blogController.DeleteBlog);

    // File
    app.get('/api/file/*', /* #swagger.tags = ['File'] */ fileController.GetFile);
    app.post('/api/file', /* #swagger.tags = ['File'] */ EnsureAuthenticated, fileMiddleware.single('file'), fileController.PostFile);
    app.delete('/api/file/*', /* #swagger.tags = ['File'] */ EnsureAuthenticated, fileController.DeleteFile);

    // Serve static client
    app.get('*', (req, res) => {
        res.sendFile(path.join(clientDistPath, clientDistFile));
    });

    // Start app
    app.listen(3000, () => {
        console.log("Server started on port 3000");
    });
};

void InitializeServer().catch((error) => {
    console.error("Failed to initialize server", error);
    process.exit(1);
});