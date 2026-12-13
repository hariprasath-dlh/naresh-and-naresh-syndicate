import {branches,branchHours} from "../data/branches";

export function BranchDetails(){
 return branches.map(branch=><div className="branch-details" key={branch.tel}>
   <h3>{branch.name}</h3>
   {branch.map?<a href={branch.map} target="_blank" rel="noopener noreferrer">{branch.address}</a>:<span>{branch.address}</span>}
   <a href={branch.tel}>{branch.phone}</a>
   {branchHours.map(line=><span key={line}>{line}</span>)}
 </div>);
}
