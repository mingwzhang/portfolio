import React from "react";
import { education } from "./educationData";

function SkillsEducation({ skills }) {
  return (
    <div id="skills-education" className="container w-75 mt-3">
      <div className="row">
        {/* Skills Section (Left Column) */}
        <div className="col-md-6">
          <h4 className="mt-1 text-center pixel-text pixel-bold-title">Skills</h4>
          <div className="row">
            {skills.map((skill, index) => (
              <div key={index} className="col-12">
                <div className="card m-1 p-2 text-center">
                  <h6 className="pixel-text">{skill.category}</h6>
                  <div className="d-flex justify-content-center flex-wrap" style={{ width: "100%" }}>
                    {skill.icons.map((icon, idx) => (
                      <div key={idx} className="icon-wrapper m-1 hover-scale">
                        {icon.src ? (
                          <img src={icon.src} alt={icon.name} />
                        ) : (
                          <i className={`${icon.class}`} title={icon.name}></i>
                        )}
                        <span className="icon-label">{icon.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Education Section (Right Column) */}
        <div className="col-md-6">
          <h4 className="mt-1 text-center pixel-text pixel-bold-title">Education</h4>

          {education.map((entry) => (
            <div key={entry.school} className="card m-1 p-2 text-center">
              <div className="d-flex flex-column align-items-center">
                <img
                  src={`${process.env.PUBLIC_URL}/img/logos/${entry.logo}`}
                  alt={`${entry.school} Logo`}
                  className={`icon-wrapper-education ${entry.logoClass}`}
                />
                <p className="pixel-text" style={{ margin: 0 }}>
                  {entry.degree}
                </p>
                <p className="pixel-text" style={{ margin: 0 }}>
                  {entry.field}
                </p>
                <p className="pixel-text" style={{ margin: "2rem 0 0 0" }}>
                  {entry.dateLabel}
                </p>
                <p className="pixel-text" style={{ margin: 0 }}>
                  {entry.date}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default SkillsEducation;
