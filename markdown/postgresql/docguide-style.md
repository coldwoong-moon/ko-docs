<!-- 원문: https://www.postgresql.org/docs/19/docguide-style.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# J.6. 스타일 가이드 {#DOCGUIDE-STYLE}

## J.6.1. 참조 페이지 {#DOCGUIDE-STYLE-REF-PAGES}

참조 페이지는 표준 레이아웃을 따라야 합니다. 이렇게 하면 사용자가 원하는 정보를 더 빨리 찾을 수 있고, 작성자도 명령의 모든 관련 측면을 문서화하도록 장려됩니다. 일관성은 PostgreSQL 참조 페이지 사이에서뿐만 아니라 운영 체제와 다른 패키지가 제공하는 참조 페이지와의 관계에서도 바람직합니다. 그래서 다음 지침을 마련했습니다. 이 지침은 대부분 여러 운영 체제가 정한 비슷한 지침과 일치합니다.

실행 가능한 명령을 설명하는 참조 페이지에는 다음 절이 이 순서대로 있어야 합니다. 해당하지 않는 절은 생략할 수 있습니다. 추가적인 최상위 절은 특별한 상황에서만 사용해야 하며, 그러한 정보는 보통 "Usage" 절에 속합니다.

<a id="DOCGUIDE-STYLE-REF-PAGES-NAME"></a>이름
:   이 절은 자동으로 생성됩니다. 명령 이름과 그 기능에 대한 반 문장 정도의 요약이 들어 있습니다.

<a id="DOCGUIDE-STYLE-REF-PAGES-SYNOPSIS"></a>개요
:   이 절에는 명령의 구문 다이어그램이 들어 있습니다. 개요에는 보통 각 명령줄 옵션을 나열하지 않아야 합니다. 이는 아래에서 합니다. 대신 입력 파일과 출력 파일이 어디에 오는지와 같은 명령줄의 주요 구성 요소를 나열하세요.

<a id="DOCGUIDE-STYLE-REF-PAGES-DESCRIPTION"></a>설명
:   명령이 하는 일을 설명하는 여러 문단입니다.

<a id="DOCGUIDE-STYLE-REF-PAGES-OPTIONS"></a>옵션
:   각 명령줄 옵션을 설명하는 목록입니다. 옵션이 많으면 하위 절을 사용할 수 있습니다.

<a id="DOCGUIDE-STYLE-REF-PAGES-EXIT-STATUS"></a>종료 상태
:   프로그램이 성공에 0을, 실패에 0이 아닌 값을 사용한다면 문서화할 필요가 없습니다. 0이 아닌 여러 종료 코드에 의미가 있다면 여기에 나열하세요.

<a id="DOCGUIDE-STYLE-REF-PAGES-USAGE"></a>사용법
:   프로그램의 하위 언어나 런타임 인터페이스를 설명합니다. 프로그램이 대화형이 아니면 이 절은 보통 생략할 수 있습니다. 그렇지 않으면 이 절은 런타임 기능을 설명하는 포괄적인 절입니다. 적절하다면 하위 절을 사용하세요.

<a id="DOCGUIDE-STYLE-REF-PAGES-ENVIRONMENT"></a>환경
:   프로그램이 사용할 수 있는 모든 환경 변수를 나열합니다. 빠짐없이 나열하도록 하세요. `SHELL` 같은 사소해 보이는 변수도 사용자에게 흥미로울 수 있습니다.

<a id="DOCGUIDE-STYLE-REF-PAGES-FILES"></a>파일
:   프로그램이 암시적으로 접근할 수 있는 모든 파일을 나열합니다. 즉, 명령줄에서 지정한 입력 파일과 출력 파일은 나열하지 말고 구성 파일 등을 나열하세요.

<a id="DOCGUIDE-STYLE-REF-PAGES-DIAGNOSTICS"></a>진단
:   프로그램이 생성할 수 있는 특이한 출력을 설명합니다. 가능한 모든 오류 메시지를 나열하지는 마세요. 이는 일이 많고 실제로는 거의 쓸모가 없습니다. 그러나 예를 들어 오류 메시지에 사용자가 파싱할 수 있는 표준 형식이 있다면, 여기가 이를 설명할 곳입니다.

<a id="DOCGUIDE-STYLE-REF-PAGES-NOTES"></a>참고
:   다른 곳에 맞지 않는 모든 것이며, 특히 버그, 구현 결함, 보안 고려 사항, 호환성 문제입니다.

<a id="DOCGUIDE-STYLE-REF-PAGES-EXAMPLES"></a>예제
:   예제

<a id="DOCGUIDE-STYLE-REF-PAGES-HISTORY"></a>역사
:   프로그램의 역사에 중요한 이정표가 있었다면 여기에 나열할 수 있습니다. 보통 이 절은 생략할 수 있습니다.

<a id="DOCGUIDE-STYLE-REF-PAGES-AUTHOR"></a>저자
:   작성자(contrib 절에서만 사용)

<a id="DOCGUIDE-STYLE-REF-PAGES-SEE-ALSO"></a>함께 보기
:   상호 참조이며, 다른 PostgreSQL 명령 참조 페이지, PostgreSQL SQL 명령 참조 페이지, PostgreSQL 매뉴얼 인용, 다른 참조 페이지(예: 운영 체제, 다른 패키지), 기타 문서의 순서로 나열합니다. 같은 그룹의 항목은 알파벳순으로 나열합니다.

SQL 명령을 설명하는 참조 페이지에는 Name, Synopsis, Description, Parameters, Outputs, Notes, Examples, Compatibility, History, See Also 절이 있어야 합니다. Parameters 절은 Options 절과 비슷하지만, 명령의 어떤 절을 나열할 수 있는지에 대해 더 자유롭습니다. Outputs 절은 명령이 기본 명령 완료 태그가 아닌 다른 것을 반환하는 경우에만 필요합니다. Compatibility 절은 이 명령이 SQL 표준을 어느 정도 준수하는지, 또는 어떤 다른 데이터베이스 시스템과 호환되는지 설명해야 합니다. SQL 명령의 See Also 절은 프로그램에 대한 상호 참조보다 SQL 명령을 먼저 나열해야 합니다.
