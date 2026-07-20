import React, { useState } from 'react';

function DisplayOrgHeading(props: { orgName: string, username: string, IDNumber: number}) {
    
    return (
        <header>
            <h1>{props.orgName} Supply Planning Dashboard</h1>
            <p>Hello {props.username}, welcome to your organization's supply planning dashboard.</p>
            <p>ID: {props.IDNumber}</p>
            <hr style={{width: "97.5vw", borderTop: "3px solid black"}} />
        </header>
            
    )
}



export default DisplayOrgHeading