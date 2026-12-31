// Conteúdo administrado pelo painel. As coleções começam vazias.
const PORTFOLIO_HOME = 'Portfólio ES.html';
const ABOUT = {lead:"Sou Elton.", paragraphs:[
  "Sou estudante de Sistemas de Informação, com interesse crescente na área de Segurança da Informação. Utilizo Linux diariamente como sistema principal, o que me deu familiaridade prática com terminal, permissões e administração básica.",
  "Estou em fase de aprendizado ativo, buscando construir uma base sólida em redes, sistemas operacionais e fundamentos de segurança, com o objetivo de seguir carreira em CyberSecurity.",
  "Aberto a oportunidades de estágio, projetos e conexões com profissionais da área."
], _en:{lead:"I'm Elton.",
"paragraphs": ["I am an Information Systems student with a growing interest in Information Security. I use Linux daily as my primary operating system, which has given me practical experience with the terminal, permissions, and basic system administration.","I am actively learning and working to build a solid foundation in networking, operating systems, and security fundamentals, with the goal of pursuing a career in Cybersecurity.","Open to internship opportunities, projects, and connecting with professionals in the field."],
}, _source:{lead:"Sou Elton.",
"paragraphs": ["Sou estudante de Sistemas de Informação, com interesse crescente na área de Segurança da Informação. Utilizo Linux diariamente como sistema principal, o que me deu familiaridade prática com terminal, permissões e administração básica.","Estou em fase de aprendizado ativo, buscando construir uma base sólida em redes, sistemas operacionais e fundamentos de segurança, com o objetivo de seguir carreira em CyberSecurity.","Aberto a oportunidades de estágio, projetos e conexões com profissionais da área."],
}};
const EDUCATION = [
  {
    "institution": "Universidade Estadual Norte Paranaense - UENP",
    "course": "Sistemas da Informação",
    "period": "Jan 2026  -  Dez 2029",
    "note": "Em andamento",
    "logo": "assets/education/universidade-estadual-norte-paranaense-uenp-ec61c7b1-4528-48bc-9f67-ec8af15cacca.png",
    "_en": {
      "course": "Information Systems",
      "period": "Jan 2026  - Dec 2029",
      "note": "In progress"
    },
    "_source": {
      "course": "Sistemas da Informação",
      "period": "Jan 2026  -  Dez 2029",
      "note": "Em andamento"
    }
  }
];
const TOOLS = [
  {
    "name": "JavaScript",
    "icon": "assets/tools/nova-ferramenta-e3f173c5-9a18-4f68-a92e-39f73e8aaeb8.svg",
    "color": "#eae839",
    "monochrome": false
  },
  {
    "name": "HTML",
    "icon": "assets/tools/nova-ferramenta-8e8d6b79-f5a2-4bd2-a9bd-b06115cf0849.svg",
    "color": "#fc550a",
    "monochrome": false
  },
  {
    "name": "C",
    "icon": "assets/tools/nova-ferramenta-4804f0f1-0e57-4882-8bd0-800d8db93501.svg",
    "color": "#a9b8ce",
    "monochrome": false
  },
  {
    "name": "CSS",
    "icon": "assets/tools/nova-ferramenta-9cd36433-7e51-4508-9876-1efcc615ff82.svg",
    "color": "#2564b9",
    "monochrome": false
  },
  {
    "name": "Java",
    "icon": "assets/tools/nova-ferramenta-3f072a21-2d22-4ee9-b5fc-8338dce41481.svg",
    "color": "#f7001e",
    "monochrome": false
  },
  {
    "name": "Python",
    "icon": "assets/tools/nova-ferramenta-85cb8c41-8de4-4b81-897e-00c829caa51b.svg",
    "color": "#3b6ca7",
    "monochrome": false
  },
  {
    "name": "Git",
    "icon": "assets/tools/nova-ferramenta-50c3b5b6-9aa8-4003-9751-2b3639f31f6b.svg",
    "color": "#ff2b0e",
    "monochrome": false
  },
  {
    "name": "GitHub",
    "icon": "assets/tools/nova-ferramenta-5c938410-02b8-4384-a912-d06b84d450b5.svg",
    "color": "#808080",
    "monochrome": false
  },
  {
    "name": "Claude",
    "icon": "assets/tools/nova-ferramenta-46dd44bd-ed1a-430a-87cc-23b24878e668.svg",
    "color": "#e17051",
    "monochrome": false
  },
  {
    "name": "Codex",
    "icon": "assets/tools/nova-ferramenta-146f451c-1836-4062-8122-96e5dac459d6.svg",
    "color": "#7000fc",
    "monochrome": false
  },
  {
    "name": "Cloudflare",
    "icon": "assets/tools/nova-ferramenta-49d44fef-e633-47b6-825c-1abddd390aaf.svg",
    "color": "#fb7b00",
    "monochrome": false
  }
];
const PROJECTS = [{
  "id": "seven-puzzles",
  "title": "Seven Puzzles",
  "description": "Seven Puzzles é um quiz de lógica e circuitos digitais pensado para uso em sala de aula.",
  "details": [
    {
      "heading": "Sobre o projeto",
      "text": "Quiz de lógica e circuitos digitais para jogar em sala de aula, com perguntas no celular, placar ao vivo e controle pelo professor. A interface inclui um guia de portas lógicas, entrada por código ou QR code, três modos de competição e um simulador que funciona sem criar sala.",
      "_en": {
        "heading": "About the projects",
        "text": "A classroom quiz on logic and digital circuits, with questions answered on phones, a live scoreboard, and teacher controls. The interface includes a logic gate guide, access by code or QR code, three competition modes, and a simulator that works without creating a room."
      },
      "_source": {
        "heading": "Sobre o projeto",
        "text": ""
      }
    },
    {
      "heading": "Como funciona",
      "text": "Seis categorias, com níveis fácil e médio.\n90 segundos por pergunta, avanço individual e explicação após a resposta.\nPlacar calculado, pausa e retomada com preservação do tempo.\nHistórico de questões que impede repetições na mesma disputa, conforme o modo.\nPainel do professor com configuração da sala, distribuição de equipes, remoções e exportação CSV.\nAcompanhamento dos participantes ativos por espectadores, sem controles administrativos. Participantes organizados por equipe e por nome nas telas de acompanhamento e do administrador, com identificação da sua equipe e aviso personalizado de vitória.\nModo teste com consulta por número e simulação completa das competições.",
      "_en": {
        "heading": "How it works",
        "text": "Six categories, with easy and medium difficulty levels.\n90 seconds per question, individual progression, and an explanation after each answer.\nAutomatically calculated scoreboard, pause and resume functionality with time preservation.\nQuestion history that prevents repetitions within the same competition, according to the selected mode.\nTeacher dashboard with room configuration, team distribution, participant removal, and CSV export.\nActive participant monitoring by spectators, without administrative controls.\nParticipants organized by team and alphabetically by name on monitoring and administrator screens, with team identification and personalized victory notifications.\nTest mode with lookup by number and full simulation of competitions."
      },
      "_source": {
        "heading": "Como funciona",
        "text": "Seis categorias, com níveis fácil e médio.\n90 segundos por pergunta, avanço individual e explicação após a resposta.\nPlacar calculado, pausa e retomada com preservação do tempo.\nHistórico de questões que impede repetições na mesma disputa, conforme o modo.\nPainel do professor com configuração da sala, distribuição de equipes, remoções e exportação CSV.\nAcompanhamento dos participantes ativos por espectadores, sem controles administrativos. Participantes organizados por equipe e por nome nas telas de acompanhamento e do administrador, com identificação da sua equipe e aviso personalizado de vitória.\nModo teste com consulta por número e simulação completa das competições."
      }
    },
    {
      "heading": "Modos de Competição",
      "text": "Individual  -  Cada participante responde a 7 perguntas, sem equipe.\tPontos e acertos definem o vencedor. Persistindo o empate, os líderes recebem uma pergunta média adicional por rodada.\nEm grupo  -  A equipe soma os pontos de seus integrantes em 7 perguntas por pessoa. A equipe vencedora avança a uma final individual de 6 médias, iniciada somente após autorização do professor.\nCompetição entre grupos  -  Primeira rodada com 7 perguntas por pessoa; seguintes com 2, uma fácil e uma média. dA pior equipe é eliminada a cada rodada, até restar uma. Não há final individual.",
      "_en": {
        "text": "Individual – Each participant answers 7 questions without being part of a team. Points and correct answers determine the winner. If a tie persists, the leading participants receive one additional medium-difficulty question per round.\n\nGroup Mode – Each team accumulates the points earned by its members over 7 questions per person. The winning team advances to an individual final consisting of 6 medium-difficulty questions, which begins only after the teacher's authorization.\n\nCompetition Between Groups – The first round consists of 7 questions per person. Each subsequent round consists of 2 questions per person: one easy and one medium-difficulty question. The lowest-scoring team is eliminated in each round until only one team remains. There is no individual final.",
        "heading": "Competition modes"
      },
      "_source": {
        "text": "Individual  -  Cada participante responde a 7 perguntas, sem equipe.\tPontos e acertos definem o vencedor. Persistindo o empate, os líderes recebem uma pergunta média adicional por rodada.\nEm grupo  -  A equipe soma os pontos de seus integrantes em 7 perguntas por pessoa. A equipe vencedora avança a uma final individual de 6 médias, iniciada somente após autorização do professor.\nCompetição entre grupos  -  Primeira rodada com 7 perguntas por pessoa; seguintes com 2, uma fácil e uma média. dA pior equipe é eliminada a cada rodada, até restar uma. Não há final individual.",
        "heading": "Modos de Competição"
      }
    }
  ],
  "technologies": [
    {
      "name": "JavaScript",
      "icon": "assets/tools/nova-ferramenta-e3f173c5-9a18-4f68-a92e-39f73e8aaeb8.svg"
    },
    {
      "name": "HTML",
      "icon": "assets/tools/nova-ferramenta-8e8d6b79-f5a2-4bd2-a9bd-b06115cf0849.svg"
    },
    {
      "name": "CSS",
      "icon": "assets/tools/nova-ferramenta-9cd36433-7e51-4508-9876-1efcc615ff82.svg"
    },
    {
      "name": "GitHub",
      "icon": "assets/tools/nova-ferramenta-5c938410-02b8-4384-a912-d06b84d450b5.svg"
    },
    {
      "name": "Cloudflare",
      "icon": "assets/tools/nova-ferramenta-49d44fef-e633-47b6-825c-1abddd390aaf.svg"
    },
    {
      "name": "Codex",
      "icon": "assets/tools/nova-ferramenta-146f451c-1836-4062-8122-96e5dac459d6.svg"
    }
  ],
  "image": "assets/projects/seven-puzzles-cf25fe7c-8320-4846-b5a3-f4da3a512474.png",
  "imageAlt": "Print do site",
  "site": "https://seven-puzzles.in-implementation.workers.dev/",
  "github": "https://github.com/Elton-code7/Seven-Puzzles",
  "imageWidth": 1920,
  "imageHeight": 962,
  "_en": {
    "imageAlt": "Screenshot of the website"
  },
  "_source": {
    "imageAlt": "Print do site"
  }
},
{
  "id": "es-portfolio",
  "title": "ES Portfólio",
  "description": "",
  "details": [],
  "technologies": [
    {
      "name": "HTML",
      "icon": "assets/tools/nova-ferramenta-8e8d6b79-f5a2-4bd2-a9bd-b06115cf0849.svg"
    },
    {
      "name": "CSS",
      "icon": "assets/tools/nova-ferramenta-9cd36433-7e51-4508-9876-1efcc615ff82.svg"
    },
    {
      "name": "JavaScript",
      "icon": "assets/tools/nova-ferramenta-e3f173c5-9a18-4f68-a92e-39f73e8aaeb8.svg"
    },
    {
      "name": "GitHub",
      "icon": "assets/tools/nova-ferramenta-5c938410-02b8-4384-a912-d06b84d450b5.svg"
    },
    {
      "name": "Git",
      "icon": "assets/tools/nova-ferramenta-50c3b5b6-9aa8-4003-9751-2b3639f31f6b.svg"
    },
    {
      "name": "Claude",
      "icon": "assets/tools/nova-ferramenta-46dd44bd-ed1a-430a-87cc-23b24878e668.svg"
    },
    {
      "name": "Codex",
      "icon": "assets/tools/nova-ferramenta-146f451c-1836-4062-8122-96e5dac459d6.svg"
    },
    {
      "name": "Cloudflare",
      "icon": "assets/tools/nova-ferramenta-49d44fef-e633-47b6-825c-1abddd390aaf.svg"
    }
  ],
  "image": "assets/projects/es-portfolio-4ead8cba-1430-4498-a5f3-fe9d767f3342.png",
  "imageAlt": "Print do site",
  "site": "https://elton-code7.github.io/Portifolio2.0/",
  "github": "https://github.com/Elton-code7/Portifolio2.0",
  "imageWidth": 1903,
  "imageHeight": 988
,
"_en": {"imageAlt":""},
"_source": {"imageAlt":"Print do site"},
}];
const LANGUAGES = {level:"A1",note:"Habilidades básicas de leitura e escrita; aprimoramento ativo da conversação.",
"_en": {"note":" Basic reading and writing skills; actively improving conversation."},
"_source": {"note":"Habilidades básicas de leitura e escrita; aprimoramento ativo da conversação."},
};
const CERTIFICATES = [
  {
    "id": "843ab5b8-f3a2-4be9-9b99-57a4586f56b4",
    "title": "CI&T - Java AI Copilot",
    "institution": "Dio.me",
    "date": "2026-11-22",
    "description": "",
    "image": "assets/certificates/369b91a7-6893-4b14-9fcf-1ddecee1c66c.png",
    "document": "assets/certificates/17d9d6f7-6531-49a5-b1ad-1e1a0f791ffd.pdf",
    "validation": "",
    "published": true
  },
  {
    "id": "98e084ff-d606-4209-a34f-22e22b42df00",
    "title": "Fundamentos em Python",
    "institution": "Voitto",
    "date": "2026-08-30",
    "description": "",
    "image": "assets/certificates/3cb55791-55f6-4c8c-a47d-56b56ab52db8.png",
    "document": "assets/certificates/ac69cdc2-b0b2-4d68-a223-a07d7d8ef1b4.pdf",
    "validation": "",
    "published": true
  }
];
const CODES = [
  {
    "_en": {
      "description": "A Java application for managing tasks with priorities, deadlines, a controlled lifecycle, and automatic background reminders. Demonstrates how Java's built-in features and good software architecture can solve real-world problems without relying on frameworks.",
      "title": "Task Manager in Java"
    },
    "_source": {
      "description": "Aplicação Java para gerenciar tarefas com prioridades, prazos, ciclo de vida controlado e lembretes automáticos em segundo plano. Mostra como recursos nativos do Java e boa arquitetura resolvem problemas reais sem depender de frameworks.",
      "title": "Gerenciador de Tarefas em Java"
    },
    "id": "d5d37c77-4496-4e0e-9280-4183ece98907",
    "title": "Gerenciador de Tarefas em Java",
    "description": "Aplicação Java para gerenciar tarefas com prioridades, prazos, ciclo de vida controlado e lembretes automáticos em segundo plano. Mostra como recursos nativos do Java e boa arquitetura resolvem problemas reais sem depender de frameworks.",
    "language": "Java 21",
    "github": "https://github.com/Elton-code7/Gerenciador-de-Tarefas-em-Java",
    "image": "assets/codes/ba09557d-10ea-4c05-aab2-c832bb292fe4.png",
    "technologies": [
      "Maven"
    ],
    "published": true
  },
  {
    "_en": {
      "description": "An educational API project that receives a text command or audio file, interprets the user's intent using AI, executes Java-based tools, and retrieves or records income and expenses. All monetary values are represented in Brazilian reais (BRL).\nThis is a completely independent project based on a DIO.me assignment. DIO.me also provided a starter repository and the code examples used in the lessons.\nThe application is an API designed to be accessed through curl, Postman, or another HTTP client. It does not include a web interface.\nThere is no bank integration, payment processing, or actual money transfer. All transactions are personal budget records.",
      "title": "Budget Management API"
    },
    "_source": {
      "description": "API de estudo que recebe um comando em texto ou um arquivo de áudio, interpreta a intenção com IA, executa ferramentas Java e consulta ou registra receitas e despesas. O dinheiro é representado em reais (BRL). Não há conexão bancária, pagamento nem transferência real: são registros de orçamento pessoal.\n\nEste é um projeto completo e independente, criado a partir do enunciado da atividade da Dio.me. Ela também forneceu repositório-base e os códigos das aulas foram fornecido.s A aplicação é uma API; use curl, Postman ou outro cliente HTTP. Não inclui interface web.",
      "title": "API de Orcamento"
    },
    "id": "78f230e5-a8b1-430b-9928-e97583cc743e",
    "title": "API de Orcamento",
    "description": "API de estudo que recebe um comando em texto ou um arquivo de áudio, interpreta a intenção com IA, executa ferramentas Java e consulta ou registra receitas e despesas. O dinheiro é representado em reais (BRL). Não há conexão bancária, pagamento nem transferência real: são registros de orçamento pessoal.\n\nEste é um projeto completo e independente, criado a partir do enunciado da atividade da Dio.me. Ela também forneceu repositório-base e os códigos das aulas foram fornecido.s A aplicação é uma API; use curl, Postman ou outro cliente HTTP. Não inclui interface web.",
    "language": "Java 21",
    "github": "https://github.com/Elton-code7/API-de-Orcamento",
    "image": "assets/codes/9051b802-3f3a-4215-84c4-af903ab7b5e8.png",
    "technologies": [
      "Spring Boot 3.5.7",
      "Spring AI 1.1.0",
      "OpenAI",
      "Spring Web + Bean Validation",
      "Spring Security",
      "Spring Data JPA + H2",
      "Flyway",
      "Maven + JUnit 5 + MockMvc",
      "Docker Compose"
    ],
    "published": true
  },
  {
    "id": "779b0d7f-b145-4032-8eff-7b4c51a7d2b4",
    "title": "Programação em C",
    "description": "Exercícios, provas e projetos em C, desenvolvidos durante meus dois primeiros semestres de estudos em programação.",
    "language": "C",
    "technologies": [],
    "github": "https://github.com/Elton-code7/Programming-in-C",
    "image": "assets/codes/cbbe19e5-c463-4510-ae8d-e805d804c43f.png",
    "published": true,
    "_en": {
      "title": "Pragrammin in C",
      "description": "Exercises, tests and projects in C, developed during my first two semesters of programming studies."
    },
    "_source": {
      "title": "Programação em C",
      "description": "Exercícios, provas e projetos em C, desenvolvidos durante meus dois primeiros semestres de estudos em programação."
    }
  }
];
