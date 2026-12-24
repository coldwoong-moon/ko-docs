<!-- 원문: https://pip.pypa.io/en/stable/development/architecture/index.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip 내부 구조의 아키텍처

참고

이 문서 절은 현재 작성 중입니다. pip 개발자들은 이 문서를 완성하는 데 도움을 주시는 것을 환영합니다. 돕고 싶다면 [추적 이슈](https://github.com/pypa/pip/issues/6831)에 알려 주시거나, 바로 풀 리퀘스트를 제출하고 그 추적 이슈에서 언급해 주세요.

참고

pip의 내부 구현을 직접 사용하는 것은 *지원되지 않으며*, 이 내부 구현은 언제든지 바뀔 수 있습니다. 자세한 내용은 [프로그램에서 pip 사용하기](../../user_guide.md#using-pip-from-your-program)를 참고하세요.

- [전반적인 기능 개요](overview.md)
  - [전반적인 흐름 개요](overview.md#broad-overview-of-flow)
- [저장소 구성과 디렉터리 구조](anatomy.md)
  - [루트와 도구](anatomy.md#root-and-tools)
  - [src 디렉터리](anatomy.md#src-directory)
- [구성 파일 처리](configuration-files.md)
  - [개요](configuration-files.md#overview)
  - [`Configuration` 클래스](configuration-files.md#configuration-class)
  - [종류](configuration-files.md#kind)
  - [향후 리팩터링 아이디어](configuration-files.md#future-refactoring-ideas)
- [파일 찾기와 선택하기(`index`와 `PackageFinder`)](package-finding.md)
  - [개요](package-finding.md#overview)
  - [`PackageFinder` 클래스](package-finding.md#the-packagefinder-class)
  - [`LinkCollector` 클래스](package-finding.md#the-linkcollector-class)
  - [`LinkEvaluator` 클래스](package-finding.md#the-linkevaluator-class)
  - [`CandidateEvaluator` 클래스](package-finding.md#the-candidateevaluator-class)
  - [`CandidatePreferences` 클래스](package-finding.md#the-candidatepreferences-class)
  - [`BestCandidateResult` 클래스](package-finding.md#the-bestcandidateresult-class)
- [명령줄 인터페이스](command-line-interface.md)
  - [개요](command-line-interface.md#overview)
  - [향후 리팩터링 아이디어](command-line-interface.md#future-refactoring-ideas)
- [설치 과정을 제어하는 옵션](upgrade-options.md)
  - [무엇을 설치할지 제어하기](upgrade-options.md#controlling-what-gets-installed)
  - [무엇을 고려할지 제어하기](upgrade-options.md#controlling-what-gets-considered)
  - [의존성 데이터 제어하기](upgrade-options.md#controlling-dependency-data)
  - [특수한 경우](upgrade-options.md#special-cases)
