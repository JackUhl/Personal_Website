import { FileService } from "../../../../services/FileService/FileService";
import { alignItemsCenter, flexGap, flexRow, flexWrap } from "../../../../styling/shared.module.css";
import { classNameJoin } from "../../../../utilities/helpers/ClassnameJoiner/ClassnameJoiner";
import { skillItemIcon, technicalSectionMargin } from "./DisplayTechnicalSkillsComponent.module.css";
import { IDisplayTechnicalSkillsComponent } from "./IDisplayTechnicalSkillsComponent";

export default function DisplayTechnicalSkillsComponent(props: IDisplayTechnicalSkillsComponent) {
    return (
        <div className={classNameJoin([flexRow, alignItemsCenter, flexGap, flexWrap, technicalSectionMargin])}>
            {props.technicalSkills.map((technicalSkill, index) => (
                <div
                    key={index}
                    className={classNameJoin([flexRow, alignItemsCenter])}
                >
                    <img src={FileService.GetFile(technicalSkill.icon)} className={skillItemIcon} data-testid="technical-skill-icon"/>
                    <p data-testid="technical-skill-name">{technicalSkill.name}</p>
                </div>
            ))}
        </div>
    )
}