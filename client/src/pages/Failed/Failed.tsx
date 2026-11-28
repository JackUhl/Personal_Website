import ErrorComponent from "../../components/ErrorComponent/ErrorComponent";
import { alignItemsCenter, flexColumn } from "../../styling/shared.module.css";
import { classNameJoin } from "../../utilities/helpers/ClassnameJoiner/ClassnameJoiner";
import { failedMargin } from "./Failed.module.css";
import IFailed from "./IFailed";

export default function Failed(props: IFailed) {
    return (
        <div className={classNameJoin([flexColumn, alignItemsCenter, failedMargin])}>
            <ErrorComponent errorText={props.errorText ? props.errorText : "Something went wrong with your request. Please refresh or try again later."} statusCode={props.statusCode}/>
        </div>
    )
}