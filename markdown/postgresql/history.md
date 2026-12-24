<!-- 원문: https://www.postgresql.org/docs/19/history.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 2. PostgreSQL의 간략한 역사 {#HISTORY}

현재 PostgreSQL이라고 부르는 객체 관계형 데이터베이스 관리 시스템은 캘리포니아 대학교 버클리에서 작성한 POSTGRES 패키지에서 유래했습니다. 수십 년에 걸친 개발을 거쳐 PostgreSQL은 이제 어디에서나 구할 수 있는 가장 발전한 오픈 소스 데이터베이스가 되었습니다.

여기에 소개한 역사에 관한 또 다른 견해는 Dr. Joe Hellerstein의 논문 "Looking Back at Postgres" [[hell18]](https://www.postgresql.org/docs/19/biblio.html#HELL18)에서 볼 수 있습니다.

## 2.1. 버클리 POSTGRES 프로젝트 {#HISTORY-BERKELEY}

Michael Stonebraker 교수가 이끈 POSTGRES 프로젝트는 방위고등연구계획국(DARPA), 육군연구소(ARO), 국립과학재단(NSF), ESL, Inc.의 후원을 받았습니다. POSTGRES의 구현은 1986년에 시작되었습니다. 시스템의 초기 개념은 [[ston86]](https://www.postgresql.org/docs/19/biblio.html#STON86)에서 발표되었고, 초기 데이터 모델의 정의는 [[rowe87]](https://www.postgresql.org/docs/19/biblio.html#ROWE87)에 실렸습니다. 당시 규칙 시스템의 설계는 [[ston87a]](https://www.postgresql.org/docs/19/biblio.html#STON87A)에 설명되어 있습니다. 스토리지 관리자의 근거와 아키텍처는 [[ston87b]](https://www.postgresql.org/docs/19/biblio.html#STON87B)에서 자세히 다루었습니다.

그 후 POSTGRES는 여러 차례 주요 릴리스를 거쳤습니다. 첫 번째 "데모웨어" 시스템은 1987년에 가동되었고 1988년 ACM-SIGMOD 콘퍼런스에서 공개되었습니다. [[ston90a]](https://www.postgresql.org/docs/19/biblio.html#STON90A)에 설명된 버전 1은 1989년 6월 소수의 외부 사용자에게 릴리스되었습니다. 첫 번째 규칙 시스템에 대한 비판([[ston89]](https://www.postgresql.org/docs/19/biblio.html#STON89))에 대응하여 규칙 시스템이 다시 설계되었고([[ston90b]](https://www.postgresql.org/docs/19/biblio.html#STON90B)), 새로운 규칙 시스템을 갖춘 버전 2가 1990년 6월에 릴리스되었습니다. 버전 3은 1991년에 나왔으며 다중 스토리지 관리자 지원, 개선된 쿼리 실행기, 다시 작성한 규칙 시스템을 추가했습니다. 이후 Postgres95(아래 참고)까지의 릴리스는 대부분 이식성과 신뢰성에 중점을 두었습니다.

POSTGRES는 많은 다양한 연구용 및 실무용 애플리케이션을 구현하는 데 사용되었습니다. 여기에는 금융 데이터 분석 시스템, 제트 엔진 성능 모니터링 패키지, 소행성 추적 데이터베이스, 의료 정보 데이터베이스, 여러 지리 정보 시스템이 포함됩니다. POSTGRES는 여러 대학에서 교육용 도구로도 사용되었습니다. 마지막으로 Illustra Information Technologies(나중에 [Informix](https://www.ibm.com/analytics/informix)에 합병되었고 현재는 [IBM](https://www.ibm.com/)이 소유)가 이 코드를 가져가 상용화했습니다. 1992년 말 POSTGRES는 [[ston92]](https://www.postgresql.org/docs/19/biblio.html#STON92)에 설명된 Sequoia 2000 과학 컴퓨팅 프로젝트의 주 데이터 관리자가 되었습니다.

외부 사용자 커뮤니티의 규모는 1993년 한 해 동안 거의 두 배가 되었습니다. 프로토타입 코드의 유지 보수와 지원이 데이터베이스 연구에 쏟아야 할 많은 시간을 차지하고 있다는 사실이 점점 분명해졌습니다. 이러한 지원 부담을 줄이기 위해 버클리 POSTGRES 프로젝트는 버전 4.2를 끝으로 공식 종료되었습니다.

## 2.2. Postgres95 {#HISTORY-POSTGRES95}

1994년 Andrew Yu와 Jolly Chen이 POSTGRES에 SQL 언어 인터프리터를 추가했습니다. 이후 Postgres95라는 새 이름으로 웹에 릴리스되어, 원래의 버클리 POSTGRES 코드의 오픈 소스 후손으로서 세상에서 스스로의 길을 찾아가게 되었습니다.

Postgres95 코드는 완전히 ANSI C로 작성되었고 크기가 25% 줄었습니다. 많은 내부 변경으로 성능과 유지 보수성이 향상되었습니다. Postgres95 릴리스 1.0.x는 Wisconsin Benchmark에서 POSTGRES 버전 4.2보다 약 30~50% 빠르게 실행되었습니다. 버그 수정 외에 주요 개선 사항은 다음과 같습니다.

-   쿼리 언어 PostQUEL이 (서버에 구현된) SQL로 대체되었습니다. (인터페이스 라이브러리 [libpq](https://www.postgresql.org/docs/19/libpq.html)의 이름은 PostQUEL에서 따온 것입니다.) 서브쿼리는 PostgreSQL(아래 참고)에 이르러서야 지원되었지만, Postgres95에서는 사용자 정의 SQL 함수로 흉내 낼 수 있었습니다. 집계 함수를 다시 구현했습니다. `GROUP BY` 쿼리 절에 대한 지원도 추가되었습니다.

-   대화형 SQL 쿼리를 위한 새 프로그램(psql)이 제공되었으며, 이 프로그램은 GNU Readline을 사용했습니다. 이것이 기존의 monitor 프로그램을 대부분 대체했습니다.

-   새로운 프런트엔드 라이브러리 `libpgtcl`이 Tcl 기반 클라이언트를 지원했습니다. 예제 셸인 `pgtclsh`는 Tcl 프로그램을 Postgres95 서버와 연결하는 새로운 Tcl 명령을 제공했습니다.

-   대형 객체 인터페이스를 전면 개편했습니다. 인버전(inversion) 대형 객체가 대형 객체를 저장하는 유일한 메커니즘이 되었습니다. (인버전 파일 시스템은 제거되었습니다.)

-   인스턴스 수준 규칙 시스템이 제거되었습니다. 규칙은 재작성 규칙으로 계속 사용할 수 있었습니다.

-   일반적인 SQL 기능과 Postgres95의 기능을 소개하는 짧은 자습서가 소스 코드와 함께 배포되었습니다.

-   빌드에 (BSD make 대신) GNU make를 사용했습니다. 또한 패치하지 않은 GCC로 Postgres95를 컴파일할 수 있게 되었습니다(double의 데이터 정렬을 수정했습니다).

## 2.3. PostgreSQL {#HISTORY-POSTGRESQL}

1996년에 이르러 "Postgres95"라는 이름이 시간의 시험을 견디지 못하리라는 것이 분명해졌습니다. 원래의 POSTGRES와 SQL 기능을 갖춘 최신 버전 사이의 관계를 반영하기 위해 PostgreSQL이라는 새 이름을 선택했습니다. 동시에 버전 번호를 6.0에서 시작하도록 정하여, 버클리 POSTGRES 프로젝트가 처음 시작한 순서로 번호를 되돌렸습니다.

Postgres는 전통적인 이유와 사람들이 PostgreSQL보다 Postgres를 더 쉽게 발음한다는 이유로 지금도 공식 프로젝트 이름으로 간주됩니다.

Postgres95를 개발하는 동안에는 서버 코드의 기존 문제를 찾아내고 이해하는 데 중점을 두었습니다. PostgreSQL에서는 모든 영역에서 작업이 계속되고 있지만, 중점이 기능과 역량을 늘리는 쪽으로 옮겨 갔습니다.

그 이후 각 PostgreSQL 릴리스에서 어떤 일이 있었는지는 [https://www.postgresql.org/docs/release/](https://www.postgresql.org/docs/release/)에서 자세히 볼 수 있습니다.
