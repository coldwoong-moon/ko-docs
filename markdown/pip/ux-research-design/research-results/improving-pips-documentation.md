<!-- 원문: https://pip.pypa.io/en/stable/ux-research-design/research-results/improving-pips-documentation.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip 문서 개선

## 문제

[공식 pip 문서](https://pip.pypa.io/en/stable/)가 사용자가 pip 문제를 해결하는 데 도움이 되는지 확인하고자 합니다. 또한 문서의 내용과 구조에서 개선할 수 있는 점을 찾고자 합니다.

[권장 사항으로 건너뛰기](#recommendations)

## 연구

### 인터뷰

pip 사용자와 문서에 관해 구체적으로 논의하는 인터뷰를 진행했습니다. 이 인터뷰에서 다음을 물었습니다.

- pip를 사용하면서 겪은 문제와 이를 해결한 방법(어떤 정보 출처를 사용했는지에 초점)
- pip 문서를 어떻게 평가하는지, 그리고 문서를 더 유용하게 만들기 위해 할 수 있는 일
- (다른 프로젝트나 언어의) 어떤 문서를 가치 있게 여기는지, 그리고 그 이유

### 설문 조사

두 개의 설문 조사를 통해 문서에 대한 피드백을 모았습니다.

- pip 사용자를 파악한 설문 조사에서 “pip에 관한 도움을 얻는 이상적인 방법은 무엇인가요?”라고 물었습니다
- pip 문서에 특화된 설문 조사도 게시했습니다.

![설문 조사 스크린샷](https://i.imgur.com/dtTnTQJ.png)

### 키워드 조사

키워드 조사 도구를 사용해 사람들이 pip 문제를 해결하기 위해 검색 엔진을 사용할 때 어떤 단어(“키워드”)를 쓰는지 파악했습니다.

### 기타 연구 방법

다음도 수행했습니다.

1. pip 문제를 해결한 경험을 기록하는 일지 연구에 참여할 자원자를 모집했습니다. 안타깝게도 커뮤니티의 관심이 부족해 완료하지 못했습니다.
2. pip 문서 사이트에서 사용자 피드백을 요청했습니다: ![pip 문서의 사용자 피드백 장치 스크린샷](https://i.imgur.com/WJVjl8N.png) 안타깝게도 이 활동으로는 유용한 피드백을 모으지 못했습니다
3. [pip 문서에 분석 도구를 설치했습니다](https://github.com/pypa/pip/pull/9146). 이것이 병합되어 유용한 데이터를 제공하기 시작하기를 기다리고 있습니다.

## 결과

모두 합쳐 다음과 같습니다.

- pip 문서에 관한 사용자 인터뷰를 5회 진행했습니다
- “pip에 관한 도움을 얻는 이상적인 방법은 무엇인가요?”라는 질문에 141개의 응답을 받았습니다
- 문서 설문 조사에 159개의 응답을 받았습니다

전반적으로 pip 문서는 커뮤니티에서 충분히 활용되지 않고 있으며, 많은 사용자가 문서가 있다는 사실을 모른다는 것을 알게 되었습니다. 대신 대부분의 사용자는 pip 문제를 해결하기 위해 흔히 쓰는 도구(Google, Stack Overflow)를 찾습니다.

“pip를 사용하다가 문제가 생기면 어떻게 하나요?”라는 질문에 대한 응답(복수 선택)은 다음과 같습니다.

- 응답자의 81.9%는 Google에서 검색합니다
- 응답자의 56.9%는 Stack Overflow에서 검색하거나 질문합니다
- 응답자의 33.8%는 명령줄에서 pip help를 사용합니다
- **응답자의 25.6%는 pip 문서를 봅니다**
- 응답자의 20.6%는 Python Packaging User Guide를 봅니다
- 응답자의 8.1%는 포럼, 커뮤니티 게시판 또는 채팅 채널에서 질문합니다

![설문 조사 결과 스크린샷](https://i.imgur.com/qlt1b4n.png)

설문 조사 결과에 따르면 사용자는 pip 문서를 다음과 같이 평가합니다.

- 유용하지 않다기보다 약간 더 유용함
- 불명확하다기보다 약간 더 명확함
- 주관이 충분히 뚜렷하지 않음

설문 조사와 사용자 인터뷰 모두에서 공통으로 나온 피드백은 다음과 같습니다.

- 문서가 검색 엔진 결과에 잘 나타나지 않습니다
- 스타일과 레이아웃이 구식입니다(참고: 이 피드백은 [새 테마가 배포되기](https://github.com/pypa/pip/pull/9012) 전에 모은 것입니다)
- 흔한 문제를 해결하거나 특정 목표를 달성하는 방법에 관한 안내/예가 충분하지 않습니다
- 문서의 정보 구조를 탐색하기 어렵고(하나로 된 거대한 사용자 안내서의 구조가 문제입니다) 가장 유용한 내용을 우선하지 않습니다
- 각 사용자의 서로 다른 상황(예: 어떤 운영 체제를 사용하는지)에 맞춘 안내가 더 있어야 합니다
- 문서의 범위가 불분명합니다
- 문서는 pip가 다른 패키징 도구의 생태계 안에 존재한다는 것을 인식해야 합니다
- [“There should be one-- and preferably only one --obvious way to do it.”(그것을 하는 분명한 방법이 하나, 되도록이면 단 하나만 있어야 한다)](https://www.python.org/dev/peps/pep-0020/) - 즉 문서는 더 강한 권장 사항을 제공해야 합니다

동영상이 도움이 될 것이라고 언급한 사용자도 있었지만, 동영상이 너무 길거나 pip를 사용하면서 겪는 종류의 문제에는 적합하지 않다고 말한 사용자가 더 많았습니다.

일부 사용자는 대면 지원, 포럼, 채팅이 도움이 될 것이라고 언급했으며, 많은 사용자가 기존 지원/커뮤니티 채널을 알지 못했습니다.

여러 사용자는 pip의 오류 메시지를 개선하면 더 나은 문서의 필요성이 줄어들 것이라고도 지적했습니다.

키워드 조사에서 일곱 가지 *검색어 유형*을 확인했습니다: “pip에 대하여”, “pip 설치”, “pip 제거”, “pip 업데이트”, “pip 사용”, “오류”, “기타”.

 키워드 조사 결과 보기

### pip에 대하여

- what is pip
- what is pip in python
- what is pip python
- what does pip mean
- what does pip stand for
- what does pip stand for python
- pip meaning

### pip 설치

- get pip
- python install pip
- install pip
- installing pip
- how to install pip python
- how to install pip
- how to download pip
- how to get pip
- how to check if pip is installed
- install pip mac
- how to install pip on mac
- install pip on mac
- install pip linux
- how to install pip linux
- how to install pip on linux
- how to install pip in ubuntu
- how to install pip ubuntu
- install pip ubuntu
- ubuntu install pip
- pip windows
- install pip windows
- pip install windows
- how to install pip windows
- how to install pip in windows
- how to install pip on windows
- how to pip install on windows
- how to install pip on windows 10
- how to run pip on windows

### pip 제거

- how to uninstall pip
- uninstall pip
- pip uninstall

### pip 업데이트

- how to update pip
- how to upgrade pip
- pip update
- pip upgrade
- upgrade pip
- how to upgrade pip on windows

### pip 사용

- how to use pip
- how to use pip install
- how to pip install
- how to use pip python
- how to install with pip
- how to run pip
- python how to use pip
- pip install requirements.txt
- pip requirements.txt
- pip freeze
- pip update package
- pip install specific version
- pip upgrade package
- pip uninstall package

### 오류

- no module named pip
- pip command not found
- pip is not recognized
- ‘pip’ is not recognized as an internal or external command, operable program or batch file.
- -bash: pip: command not found
- pip is not recognized as an internal or external command
- pip install invalid syntax

### 기타

- how to add pip to path
- how to check pip version
- how does pip work
- where does pip install packages
- pip vs pip3
- where is pip installed

  

“install pip” 검색어가 많다는 것은 현재 설치 문서를 개선해야 하며, 사용자가 자신의 운영 체제에 맞는 해결책을 찾고 있음을 강하게 시사합니다.

“pip에 대하여” 검색어는 pip가 무엇이고 무엇을 하는지 같은 pip의 기초를 더 잘 설명하는 문서가 초보자에게 도움이 될 것임을 시사하기도 합니다.

## 권장 사항

연구를 바탕으로 pip 팀에 다음을 권장합니다.

- 문서의 구조를 개편하세요.

  - 하나로 된 거대한 페이지를 적절한 메타 태그가 있는 주제별 독립 페이지로 나눕니다. 이렇게 하면 pip 문제를 해결하기 위해 Google을 사용하는 81.9%의 사용자에게 문서가 검색 결과의 더 위쪽에 나타나는 데 도움이 됩니다.
  - 가장 많이 사용되는 기능을 우선합니다(지침은 “[기능 구매하기](prioritizing-features.md)” 결과 참고)
- 흔한 질문을 다루고, 오류 메시지를 설명하고, 사용자가 더 많은 도움을 찾을 수 있는 곳을 알려 주는 “문제 해결” 절을 문서에 추가합니다
- 다음을 통해 Python 패키징 생태계에서 pip의 역할에 관한 맥락을 더 제공하세요.

  - pip를 사용하기 위해 사용자가 이해해야 하는 패키징 개념 소개하기
  - 패키징 생태계 안에서 pip의 역할/범위 설명하기
  - pip를 다른 도구와 비교하기
- 새로운 pip 사용자에게 pip의 가장 기본적인 기능을 사용하는 데 필요한 모든 것을 차근차근 알려 주는 초보자 안내서를 개발하세요. 여기에는 사용자가 성공하는 데 걸림돌이 될 수 있는, pip 범위 밖의 개념(예: 터미널을 열고 사용하는 방법, 가상 환경을 설정하는 방법)을 다루는 것도 포함해야 합니다
- 각 페이지에 (적절한 경우) 다음 절을 추가하세요.

  - “팁과 요령” - 알아 둘 것 / 주의할 함정
  - “문제 해결” - 가능한 오류 메시지와 권장 해결책. 적절한 경우 문제 해결 절의 내용으로 링크해야 합니다.
  - “함께 보기”(외부 자료 링크 - 예: 유용한 stack overflow 질문, 블로그 글 등)
- 전반적으로 다음과 같은 내용을 작성하세요.

  - 주관이 뚜렷한 내용. 대부분의 경우에 효과가 있는 해결책을 우선하면서, 가능한 예외 상황과 우회 방법은 “팁과 요령”, “문제 해결”, “함께 보기” 내용에서 안내합니다
  - 검색 결과에 더 잘 보이도록 키워드를 사용하는 내용
  - 서로 다른 맥락(예: Windows, Linux, MacOSX 사용자)에 맞는 안내를 제공하는 내용
  - packaging.python.org를 포함한 외부 출처와의 상호 링크를 늘리는 내용

### 제안하는 사이트맵

위의 사용자 의견을 바탕으로, 위 권장 사항에 맞춰 pip 문서를 다시 개발하는 데 지침이 되도록 [사이트맵](https://i.imgur.com/UP5q09W.png) 제안(링크를 열면 더 큰 형식의 이미지가 나옴)을 만들었습니다.

![사이트맵. 자세한 내용은 아래 요약 참고](https://i.imgur.com/UP5q09W.png)

 이 사이트맵에 대한 참고 사항 보기

#### 노드 1.0: 빠른 참고

*페이지 목적:*

- pip를 설치하고 pip의 주요 기능을 사용하는 방법에 관한 간단한 개요를 pip 사용자에게 제공하기
- 문서의 다른 (더 자세한) 영역으로 링크하기

*제안하는 내용:*

- 가상 환경 사용 방법을 포함한 빠른 설치 안내. 머신에 둘 이상의 Python 프로젝트를 설치하려는 사용자에게 필요합니다.
- 흔한 명령/작업([기능 구매하기](prioritizing-features.md) 데이터 기반)

---

#### 노드 2.0: pip에 대하여

*페이지 목적:*

- 새로운 사용자에게 pip 소개하기

*제안하는 내용:*

- pip를 명령줄 프로그램으로 소개
- 명령줄이 무엇이고 여러 운영 체제에서 어떻게 사용하는지 설명
- pip가 무엇이고 무엇을 하는지, 그리고 무엇의 약자인지 설명
- 패키징 개념(노드 2.1)으로 링크
- pip의 범위(예: 패키지 설치와 제거)를 설명하고 다른 도구(노드 2.2)로 링크

#### 노드 2.1: 패키징 개념

*페이지 목적:*

- 새로운 pip 사용자에게 패키징 개념 소개하기

*제안하는 내용:*

- 패키지란 무엇인가요?
- 어떤 유형의 패키지가 있나요? 예: 파일 유형
- 패키지 버전 관리란 무엇인가요 / 요구 사항 지정자란 무엇인가요? (참고: 여기에서 가능한 의존성 충돌에 관해 설명)
- 패키지는 어디에서 얻나요?
- 시스템에 패키지가 설치되는 방식을 어떻게 제어해야 하나요(예: virtualenv와 환경 격리)
- 환경을 어떻게 재현하거나 반복 가능성을 보장할 수 있나요? (예: requirements 파일)
- 보안에 관해 무엇을 알아야 하나요? (예: 해시 검사, PyPI 이름 선점)
- 노드 2.2(“pip와 다른 패키징 도구 비교”)로 링크

#### 노드 2.2: pip와 다른 패키징 도구 비교

*페이지 목적:*

- pip를 범위가 같은 다른 도구와 비교하기
- pip가 *패키징 생태계* 안에 존재한다는 것을 강조하고 다른 패키징 도구로 링크하기

*제안하는 내용:*

- pip를 다른 설치 도구(예: poetry, pipenv, conda)와 비교. 각각의 기능과 장단점은 무엇인가요? 패키징 사용자가 다른 것 대신 하나를 선택하는 이유는 무엇인가요?
- 다른 패키징 프로젝트를 간단히 소개. https://packaging.python.org/key_projects/ 로 링크

---

#### 노드 3.0: pip 설치하기

*페이지 목적:*

- pip 사용자가 pip를 설치하도록 돕기

*제안하는 내용:*

- 여러 운영 체제별 경로를 강조하여 현재 페이지를 재구성
- 추가 도움을 제공하기 위해 “팁과 요령”, “문제 해결”, “함께 보기”(외부 자료 링크) 절 추가

---

#### 노드 4.0: 튜토리얼

*페이지 목적:*

- pip 튜토리얼의 출발점 제공하기

*제안하는 내용:*

- 적절한 경우 하위 페이지를 포함하여 튜토리얼로 링크

#### 노드 4.1: pip를 사용해 첫 패키지 설치하기

*페이지 목적:*

- 새로운 pip 사용자가 pip를 시작하도록 돕기

*제안하는 내용:* 다음을 다루는 단계별 튜토리얼(여러 페이지로 나눌 수 있음)

- 명령줄 사용하기
- pip 설치하기(또는 pip가 설치되어 있는지 확인하기)
- 가상 환경 만들기/활성화하기(여기에는 venv를 사용하되 대안도 안내)
- 패키지 설치하기
- 패키지가 설치된 위치 보여 주기
- virtualenv 비활성화하기/다시 활성화하기
- 패키지 제거하기

#### 노드 4.2: 고급 튜토리얼 - 프록시 뒤에서 pip 사용하기

*페이지 목적:*

- 고급 pip 사용자가 특정 목표를 달성하도록 돕기

*제안하는 내용:*

- 프록시 뒤에서 pip를 사용하기 위한 단계별 튜토리얼

참고: 팀이 필요성을 파악하거나 커뮤니티가 요청하는 대로 다른 고급 튜토리얼을 추가해야 합니다.

---

#### 5.0: pip 사용하기

*페이지 목적:*

- 사용자 안내서와 레퍼런스 안내서의 출발점 제공하기

*제안하는 내용:*

- 사용자 안내서의 각 주제로 링크
- 레퍼런스 안내서로 링크

#### 5.1: 사용자 안내서

*페이지 목적:*

- pip의 핵심 기능에 관한 구체적이고 자세한 안내를 사용자에게 제공하기

*제안하는 내용:* 현재 사용자 안내서를 별도의 페이지나 주제별로 연결된 페이지로 나눕니다. 제안하는 순서는 다음과 같습니다.

- pip 실행하기
- 패키지 설치하기
- 패키지 제거하기
- requirements 파일로 환경 다시 만들기

  - 소제목: “고정된 버전 번호”
  - 소제목: “해시 검사 모드”
- 패키지 나열하기
- 패키지 검색하기
- 로컬 패키지에서 설치하기
- 휠에서 설치하기
- Wheel 번들
- “필요한 경우에만” 재귀적 업그레이드
- 구성
- 사용자 설치
- 명령 자동 완성
- 기본 인증 자격 증명
- 프록시 서버 사용하기(튜토리얼 링크 포함)
- 제약 파일
- 프로그램에서 pip 사용하기

가능한 경우 각 페이지에는 다음이 포함되어야 합니다.

- 우회 방법, 흔한 *함정*, 예외적인 사용 사례를 위한 “팁과 요령”
- 해당하는 경우 노드 6.2(“오류 메시지 문제 해결”)의 내용으로 링크하는 “문제 해결” 정보
- 외부 자료(예: stack overflow 질문, 게시판의 유용한 글타래, 블로그 글 등)로 링크하는 “함께 보기”

참고: 다음 내용은 옮겨야 합니다.

- 충돌하는 의존성 해결하기(노드 6.2 “오류 메시지 문제 해결”로 이동)
- 의존성 해석 백트래킹(노드 6.2 “오류 메시지 문제 해결”로 이동)
- 20.3에서 pip 의존성 해석기의 변경 사항(노드 7.0 “뉴스, 변경 로그, 로드맵”으로 이동)

#### 5.2: 레퍼런스 안내서

*페이지 목적:*

- pip의 CLI 문서화하기

*제안하는 내용:*

- https://pip.pypa.io/en/stable/reference/

---

#### 6.0: 도움말

*페이지 목적:*

- 사용자가 pip에 관한 질문의 답을 찾기 위한 출발점 제공하기

*제안하는 내용:*

- 다음으로 링크

  - 6.1 “자주 묻는 질문(FAQ)”
  - 6.2 “오류 메시지 문제 해결”
  - 6.3 “더 많은 도움 찾기”

#### 6.1: 자주 묻는 질문(FAQ)

*페이지 목적:*

- 흔한 pip 질문/검색어에 답하기

*제안하는 내용:*

- pip와 pip3의 차이는 무엇인가요?
- pip는 패키지를 어디에 설치하나요?
- pip의 버전은 어떻게 확인하나요?
- pip를 path에 추가하려면 어떻게 하나요?
- pip는 어디에 설치되어 있나요?
- pip는 무엇의 약자인가요?

더 많은 예는 [Stack Overflow의 인기 질문](https://stackoverflow.com/search?q=pip&s=ec4ee117-277a-4c5d-a3f5-c921ca6c5da6)을 참고하세요.

#### 6.2: 오류 메시지 문제 해결

*페이지 목적:*

- pip 사용자가 pip를 사용하다가 오류를 겪을 때 문제를 해결하도록 돕기

*제안하는 내용:* 각 (흔한) 오류 메시지에 대해 다음을 수행합니다.

- 무슨 일이 일어났는지 설명
- 왜 일어났는지 설명
- 문제를 해결하기 위해 사용자가 할 수 있는 일 설명

참고: [ResolutionImpossible](https://pip.pypa.io/en/stable/user_guide/#fixing-conflicting-dependencies) 문서와 [의존성 해석 백트래킹](https://pip.pypa.io/en/stable/user_guide/#dependency-resolution-backtracking) 문서를 모두 이곳으로 옮겨야 합니다.

#### 6.3: 더 많은 도움 찾기

*페이지 목적:*

- pip 문서에서 필요한 정보를 찾을 수 없는 경우 pip 사용자에게 다른 자료 안내하기

*제안하는 내용:*

- [도움 받기](https://pip.pypa.io/en/stable/user_guide/#getting-help)를 참고하세요

---

#### 7.0: 뉴스, 변경 로그, 로드맵

*페이지 목적:*

- 다음에 관한 정보 공유하기:

  - pip의 최근 변경 사항
  - pip의 예정된 변경 사항
  - pip를 개선하기 위한 아이디어, 특히 자금 지원이 유용할 부분 강조

*제안하는 내용:*

- [20.3에서 pip 의존성 해석기의 변경 사항(2020)](https://pip.pypa.io/en/stable/user_guide/#changes-to-the-pip-dependency-resolver-in-20-3-2020)
- pip에 관한 PSF 블로그 글 링크
- [자금 지원이 가능한 패키징 개선 사항](https://github.com/psf/fundable-packaging-improvements/blob/master/FUNDABLES.md)으로 링크

---

#### 8.0: 기여하기

*페이지 목적:*

- 새로운 사람이 pip 프로젝트에 기여하도록 장려하기
- 프로젝트가 개발뿐 아니라 다양한 *유형*의 기여를 가치 있게 여긴다는 것을 보여 주기
- 과거와 현재의 기여자를 인정하기

*제안하는 내용:*

- 오픈 소스 프로젝트로서의 pip 소개
- 기여자 행동 강령
- 가치 있게 여기는 다양한 유형의 기여 인정
- pip 메인테이너를 포함한 기여자 목록

#### 8.1: 개발

*페이지 목적:*

- pip에 코드를 기여하려는 사람이 시작하도록 돕기

*제안하는 내용:*

- https://pip.pypa.io/en/stable/development/

#### 8.2: UX 설계

*페이지 목적:*

- pip에 UX(연구 또는 설계)를 기여하려는 사람이 시작하도록 돕기
- UX 지식과 연구 결과를 pip 팀과 공유하기

*제안하는 내용:*

- UX 지침과 이를 pip 프로젝트에 적용하는 방법
- 현재 진행 중인 UX 활동(예: 진행 중인 설문 조사, 인터뷰 시간대 등)
- UX 산출물(예: 페르소나)을 포함한 이전 연구와 결과

#### 8.3: 문서

*페이지 목적:*

- pip 문서에 기여하려는 사람이 시작하도록 돕기
- pip 문서와 관련된 이전 연구와 권장 사항 공유하기

*제안하는 내용:*

- 이 안내서
- 글쓰기 스타일 가이드 / 용어집 - 예시는 [Warehouse 문서](https://warehouse.pypa.io/ui-principles/#4-write-clearly-with-consistent-style-and-terminology)를 참고하세요.

### 향후 연구 제안

pip 문서를 계속 개선하기 위해 다음을 제안합니다.

- pip 사용자와 함께 [카드 분류](https://www.nngroup.com/articles/card-sorting-definition/)를 수행해 페이지의 이상적인 순서와 묶음 정하기
- 문서 분석 데이터를 정기적으로 검토해 가장 많이/적게 방문한 페이지 파악하기
- Stack Overflow를 정기적으로 검토해 FAQ에 넣을 질문 찾기
- 사용자가 문서 사이트에 있는 동안 사용자 피드백을 모으는 장치 마련하기
