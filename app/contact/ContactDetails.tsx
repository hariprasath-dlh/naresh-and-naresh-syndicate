import {BranchDetails} from "../../components/BranchDetails";
import {Email} from "../../components/Interactive";

export function ContactDetails(){
 return <div className="help-details"><BranchDetails/><div><small>Email</small><Email/>
 <a href="#enquiry">Use the contact form instead</a></div></div>
}
