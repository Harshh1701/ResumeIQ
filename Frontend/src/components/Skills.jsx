function Skills(props) {
  return (
    <section>
      <h2>{props.title}</h2>

      <ul>
        {props.skills.map((skill, index) => (
          <li key={index}>{skill}</li>
        ))}
      </ul>
    </section>
  );
}

export default Skills;