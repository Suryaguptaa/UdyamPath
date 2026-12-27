\# UdyamPath



\*\*AI-Powered Skill-to-Enterprise Pathway Explorer\*\*



UdyamPath is an AI-powered platform designed to help individuals explore how their existing skills can be transformed into sustainable business and entrepreneurial opportunities.



The platform combines structured enterprise information with generative AI to provide actionable guidance, helping aspiring entrepreneurs move from skill identification to enterprise planning.



\## Overview



UdyamPath was developed as a prototype for the Skill-to-Enterprise Pathway Explorer initiative proposed by the Singapuri Industrial Promotion Council (SIPC).



The project aims to simplify enterprise exploration by providing an accessible, technology-driven approach to skill-based entrepreneurship and sustainable livelihoods.



\## Key Features



\- \*\*AI-Powered Exploration:\*\* Natural language queries powered by Google Gemini.

\- \*\*Enterprise Pathways:\*\* Structured guidance for transforming skills into business opportunities.

\- \*\*Personalized Recommendations:\*\* Relevant suggestions based on user requirements.

\- \*\*RESTful APIs:\*\* Backend endpoints for pathway management and AI interaction.

\- \*\*Exception Handling:\*\* Centralized error handling for consistent API responses.

\- \*\*Responsive Interface:\*\* Clean and accessible web-based user experience.



\## Tech Stack



| Technology | Purpose |

|---|---|

| Java | Backend development |

| Spring Boot | Application framework |

| Spring Data JPA | Data persistence |

| MySQL | Relational database |

| Google Gemini | Generative AI |

| HTML, CSS, JavaScript | Frontend |

| Maven | Dependency and build management |

| Git \& GitHub | Version control |



\## System Architecture



```text

&#x20;             User Interface

&#x20;                   |

&#x20;                REST API

&#x20;                   |

&#x20;           Controller Layer

&#x20;                   |

&#x20;             Service Layer

&#x20;              /         \\

&#x20;      Repository       AI Service

&#x20;          |                |

&#x20;       Database        Gemini API

```



The application follows a layered architecture that separates presentation, business logic, data persistence, and AI integration.



\## Application Workflow



1\. The user submits a skill or enterprise-related query.

2\. The frontend communicates with the backend through REST APIs.

3\. The service layer processes the request.

4\. The AI service interacts with Gemini to generate relevant guidance.

5\. The structured response is returned to the user interface.



\## Project Structure



```text

UdyamPath/

â””â”€â”€ explorer/

&#x20;   â””â”€â”€ explorer/

&#x20;       â”œâ”€â”€ pom.xml

&#x20;       â””â”€â”€ src/

&#x20;           â”œâ”€â”€ main/

&#x20;           â”‚   â”œâ”€â”€ java/com/udyampath/explorer/

&#x20;           â”‚   â”‚   â”œâ”€â”€ controller/

&#x20;           â”‚   â”‚   â”œâ”€â”€ service/

&#x20;           â”‚   â”‚   â”œâ”€â”€ repository/

&#x20;           â”‚   â”‚   â”œâ”€â”€ entity/

&#x20;           â”‚   â”‚   â”œâ”€â”€ dto/

&#x20;           â”‚   â”‚   â””â”€â”€ exception/

&#x20;           â”‚   â””â”€â”€ resources/

&#x20;           â”‚       â”œâ”€â”€ prompts/

&#x20;           â”‚       â””â”€â”€ static/

&#x20;           â””â”€â”€ test/

```



\## Getting Started



\### Prerequisites



\- Java Development Kit

\- Maven

\- MySQL

\- Google Gemini API key



\### Installation



Clone the repository:



```bash

git clone https://github.com/Suryaguptaa/UdyamPath.git

cd UdyamPath

```



Configure the database connection and Gemini API credentials in your local Spring Boot application configuration.



Start the application:



```bash

mvn spring-boot:run

```



Access the application at:



```text

http://localhost:8080

```



\## Security and Configuration



Sensitive configuration files, API keys, and database credentials are intentionally excluded from version control. Local configuration is required before running the application.



\## Future Enhancements



\- Multilingual support for regional accessibility.

\- Integration with government entrepreneurship schemes.

\- Expanded sector-specific enterprise information.

\- Detailed financial feasibility analysis.

\- Location-based enterprise recommendations.



\## Project Status



Functional prototype developed to demonstrate the potential of AI-assisted skill-to-enterprise exploration.



\## Author



\*\*Surya Dev Gupta\*\*



Backend Development Â· Java Â· Spring Boot Â· Generative AI



\[GitHub](https://github.com/Suryaguptaa)



\---



\*Bridging the gap between skills, opportunities, and sustainable entrepreneurship.\*


