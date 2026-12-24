<!-- 원문: https://pip.pypa.io/en/stable/development/index.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 개발

Pip는 자원봉사자가 유지 관리하는 오픈 소스 프로젝트이며 모든 형태의 기여를 환영합니다. 아래 절들은 개발, 테스트, 문서 작성을 시작하는 데 도움이 될 것입니다.

질문하거나 참여하기 위해 [Libera.chat의](https://kiwiirc.com/nextclient/#ircs://irc.libera.chat:+6697/pypa-dev) `#pypa`(일반적인 패키징 논의와 사용자 지원)와 `#pypa-dev`(패키징 도구 개발에 관한 논의), 또는 [PyPA Discord](https://discord.gg/pypa)의 `#pip` 채널에 참여할 수도 있습니다.

- [시작하기](getting-started.md)
  - [소스 코드 얻기](getting-started.md#get-the-source-code)
  - [개발 환경](getting-started.md#development-environment)
  - [소스 트리에서 pip 실행하기](getting-started.md#running-pip-from-source-tree)
  - [테스트 실행하기](getting-started.md#running-tests)
  - [린터 실행하기](getting-started.md#running-linters)
  - [디버거에서 pip 실행하기](getting-started.md#running-pip-under-a-debugger)
  - [pip 프로파일링하기](getting-started.md#profiling-pip)
  - [문서 빌드하기](getting-started.md#building-documentation)
  - [다음 단계](getting-started.md#what-next)
- [기여하기](contributing.md)
  - [Pip의 내부 구조](contributing.md#pip-s-internals)
  - [AI 정책](contributing.md#ai-policy)
  - [풀 리퀘스트 제출하기](contributing.md#submitting-pull-requests)
  - [자동화된 테스트](contributing.md#automated-testing)
  - [NEWS 항목](contributing.md#news-entries)
  - [브랜치 업데이트하기](contributing.md#updating-your-branch)
  - [메인테이너 되기](contributing.md#becoming-a-maintainer)
- [지속적 통합](ci.md)
  - [지원되는 인터프리터](ci.md#supported-interpreters)
  - [검사](ci.md#checks)
  - [서비스](ci.md#services)
  - [현재 실행되는 테스트](ci.md#current-run-tests)
- [이슈 분류](issue-triage.md)
  - [이슈 트래커](issue-triage.md#issue-tracker)
  - [이슈 분류하기](issue-triage.md#triage-issues)
  - [흔한 이슈](issue-triage.md#common-issues)
  - [재배포자의 변경으로 생긴 이슈](issue-triage.md#for-issues-caused-by-changes-by-redistributors)
- [pip 내부 구조의 아키텍처](architecture/index.md)
  - [전반적인 기능 개요](architecture/overview.md)
  - [저장소 구성과 디렉터리 구조](architecture/anatomy.md)
  - [구성 파일 처리](architecture/configuration-files.md)
  - [파일 찾기와 선택하기(`index`와 `PackageFinder`)](architecture/package-finding.md)
  - [명령줄 인터페이스](architecture/command-line-interface.md)
  - [설치 과정을 제어하는 옵션](architecture/upgrade-options.md)
- [릴리스 프로세스](release-process.md)
  - [릴리스 주기](release-process.md#release-cadence)
  - [사용 중단 정책](release-process.md#deprecation-policy)
  - [지원되는 버전](release-process.md#supported-versions)
  - [기능 플래그](release-process.md#feature-flags)
  - [릴리스 프로세스](release-process.md#id5)
- [벤더링 정책](vendoring-policy.md)
  - [근거](vendoring-policy.md#rationale)
  - [수정 사항](vendoring-policy.md#modifications)
  - [자동 벤더링](vendoring-policy.md#automatic-vendoring)
  - [로컬 패치 관리하기](vendoring-policy.md#managing-local-patches)
  - [디번들링](vendoring-policy.md#debundling)

참고

pip의 개발 문서가 재배치되어 일부 오래된 참조가 깨졌을 수 있습니다.
