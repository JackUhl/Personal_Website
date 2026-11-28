import error from "../../assets/svg/error.svg"
import { flexColumn, flexGap, flexRow, flexWrap } from "../../styling/shared.module.css";
import { classNameJoin } from "../../utilities/helpers/ClassnameJoiner/ClassnameJoiner";
import WindowComponent from "../WindowComponent/WindowComponent";
import { errorDialog, errorIcon } from "./ErrorComponent.module.css";
import { IErrorComponent } from "./IErrorComponent";


export default function ErrorComponent(props: IErrorComponent) {
    return (
        <WindowComponent title={"Error"}>
            <div className={errorDialog} data-testid="error">
                <div className={classNameJoin([flexRow, flexGap, flexWrap])}>
                    <img src={error} className={errorIcon} />
                    <div className={classNameJoin([flexColumn])}>
                        <h2>Error Code: {props.statusCode}</h2>
                        <p>{props.errorText}</p>
                    </div>
                </div>
            </div>
        </WindowComponent>
    )
}