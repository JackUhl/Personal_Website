import { useContext, useEffect, useMemo, useState } from "react";

import cancelSvg from "../../assets/svg/close.svg";
import editSvg from "../../assets/svg/edit.svg";
import saveSvg from "../../assets/svg/save.svg";
import OnClickButtonComponent from "../../components/OnClickButtonComponent/OnClickButtonComponent";
import RevealComponent from "../../components/RevealComponent/RevealComponent";
import { AuthenticationContext } from "../../contexts/AuthenticationContext";
import { useFetch } from "../../hooks/useFetch/useFetch";
import { useHeartbeat } from "../../hooks/useHeatbeat/useHeartbeat";
import { useIsMobile } from "../../hooks/useIsMobile/useIsMobile";
import { LoadingState } from "../../models/enums/LoadingState";
import { ResumeDocument, ResumeItems } from "../../models/objects/ResumeItems";
import { ResumeService } from "../../services/ResumeService/ResumeService";
import { alignItemsCenter, columnGap, flexRow, icon, justifyContentCenter, justifyContentEnd } from "../../styling/shared.module.css";
import { classNameJoin } from "../../utilities/helpers/ClassnameJoiner/ClassnameJoiner";
import { deepCopy } from "../../utilities/helpers/Cloning/Cloning";
import Failed from "../Failed/Failed";
import Loading from "../Loading/Loading";
import DisplayExperienceItemsComponent from "./ExperienceItemsComponent/DisplayExperienceItemsComponent/DisplayExperienceItemsComponent";
import EditExperienceItemsComponent from "./ExperienceItemsComponent/EditExperienceItemsComponent/EditExperienceItemsComponent";
import { desktopResumeContainer, errorText, mobileResumeContainer, sectionTitle } from "./Resume.module.css"
import DisplayResumeDocumentComponent from "./ResumeDocumentComponent/DisplayResumeDocumentComponent/DisplayResumeDocumentComponent";
import EditResumeDocumentComponent from "./ResumeDocumentComponent/EditResumeDocumentComponent/EditResumeDocumentComponent";
import DisplayTechnicalSkillsComponent from "./TechnicalSkillComponent/DisplayTechnicalSkillsComponent/DisplayTechnicalSkillsComponent";
import EditTechnicalSkillsComponent from "./TechnicalSkillComponent/EditTechnicalSkillsComponent/EditTechnicalSkillsComponent";

export default function Resume() {
    const [editMode, setEditMode] = useState(false);
    const [resumeItems, setResumeItems] = useState<ResumeItems | undefined>(undefined);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [failedSubmit, setFailedSubmit] = useState(false);

    const isMobile = useIsMobile();
    const serviceCall = useMemo(() => ResumeService.GetResume(), []);
    const { response, loadingState, statusCode } = useFetch(serviceCall);
    const isAdmin = useContext(AuthenticationContext);
    useHeartbeat(isAdmin && editMode);

    useEffect(() => {
        if (loadingState == LoadingState.success && response) {
            setResumeItems(deepCopy(response));
        }
    }, [loadingState, response]);

    const handleEditClick = () => {
        setEditMode(true);
    }

    const handleCancelClick = () => {
        setResumeItems(deepCopy(response));
        setEditMode(false);
    }

    const handleSaveClick = () => {
        setFailedSubmit(false);
        setIsSubmitting(true);
        ResumeService.PutResume(resumeItems as ResumeItems).then((response) => {
            setResumeItems(response.data);
            setEditMode(false);
        }).catch(() => {
            setFailedSubmit(true);
        }).finally(() => {
            setIsSubmitting(false);
        });
    }

    if (loadingState == LoadingState.loading) {
        return <Loading />
    }

    if (loadingState == LoadingState.failed) {
        return <Failed statusCode={statusCode} />
    }

    return (
        <div className={isMobile ? mobileResumeContainer : desktopResumeContainer}>
            <RevealComponent>
                {isAdmin && !editMode &&
                    <div className={classNameJoin([flexRow, justifyContentEnd])}>
                        <OnClickButtonComponent
                            onClick={handleEditClick}
                        >
                            <div className={classNameJoin([flexRow, alignItemsCenter])}>
                                <img src={editSvg} className={icon} />
                                <span>Edit Resume</span>
                            </div>
                        </OnClickButtonComponent>
                    </div>
                }
                <p className={sectionTitle}>Work Experience</p>
                {resumeItems && resumeItems.workExperiences &&
                    <>
                        {editMode ?
                            <EditExperienceItemsComponent
                                experienceItems={resumeItems.workExperiences}
                                updateExperienceItems={(updatedWorkExperienceItems) => {
                                    setResumeItems({
                                        ...resumeItems,
                                        workExperiences: updatedWorkExperienceItems
                                    })
                                }}
                            />
                            :
                            <DisplayExperienceItemsComponent
                                experienceItems={resumeItems.workExperiences}
                            />
                        }
                    </>
                }
                <p className={sectionTitle}>Education</p>
                {resumeItems && resumeItems.educationExperiences &&
                    <>
                        {editMode ?
                            <EditExperienceItemsComponent
                                experienceItems={resumeItems.educationExperiences}
                                updateExperienceItems={(updatedEducationExperienceItems) => {
                                    setResumeItems({
                                        ...resumeItems,
                                        educationExperiences: updatedEducationExperienceItems
                                    })
                                }}
                            />
                            :
                            <DisplayExperienceItemsComponent
                                experienceItems={resumeItems.educationExperiences}
                            />
                        }
                    </>
                }
                <p className={sectionTitle}>Technical Skills</p>
                {resumeItems && resumeItems.technicalSkills &&
                    <>
                        {editMode ?
                            <EditTechnicalSkillsComponent
                                technicalSkills={resumeItems.technicalSkills}
                                updateTechnicalSkills={(updatedTechnicalExperienceItems) => {
                                    setResumeItems({
                                        ...resumeItems,
                                        technicalSkills: updatedTechnicalExperienceItems
                                    })
                                }}
                            />
                            :
                            <DisplayTechnicalSkillsComponent
                                technicalSkills={resumeItems.technicalSkills}
                            />
                        }
                    </>
                }
                {resumeItems && resumeItems.resumeDocument &&
                    <>
                        {editMode ?
                            <EditResumeDocumentComponent
                                resumeDocument={resumeItems.resumeDocument}
                                updateResumeDocument={(updatedResumeDocument: ResumeDocument) => {
                                    setResumeItems({
                                        ...resumeItems,
                                        resumeDocument: updatedResumeDocument
                                    });
                                }}
                            />
                            :
                            <DisplayResumeDocumentComponent
                                resumeDocument={resumeItems.resumeDocument}
                            />
                        }
                    </>
                }
                {isAdmin && editMode &&
                    <div>
                        <div className={classNameJoin([flexRow, justifyContentEnd, columnGap])}>
                            <OnClickButtonComponent
                                onClick={handleCancelClick}
                            >
                                <div className={classNameJoin([flexRow, alignItemsCenter])}>
                                    <img src={cancelSvg} className={icon} />
                                    <span>Cancel</span>
                                </div>
                            </OnClickButtonComponent>
                            <OnClickButtonComponent
                                onClick={handleSaveClick}
                                isSubmitting={isSubmitting}
                            >
                                <div className={classNameJoin([flexRow, alignItemsCenter])}>
                                    <img src={saveSvg} className={icon} />
                                    <span>Save</span>
                                </div>
                            </OnClickButtonComponent>
                        </div>
                        {failedSubmit && (
                            <div className={classNameJoin([flexRow, justifyContentCenter, alignItemsCenter])}>
                                <p className={errorText}>Error editing resume</p>
                            </div>
                        )}
                    </div>
                }
            </RevealComponent>
        </div>
    )
}