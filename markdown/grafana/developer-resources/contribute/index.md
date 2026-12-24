<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/contribute/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana에 기여하기

이 페이지에서는 Grafana 소프트웨어 생태계에 기여하거나 Grafana용 플러그인을 만들려는 개발자를 위한 리소스를 나열합니다.

## Grafana와 소통하기

질문하고, 문제를 보고하고, 변경을 제안할 때는 알맞은 곳을 이용하세요.

- **GitHub 이슈와 풀 리퀘스트**: Grafana 코어와 유지 관리되는 플러그인의 재현 가능한 버그, 작고 실행 가능한 기능 요청, 풀 리퀘스트를 통한 코드나 문서 변경에 사용합니다. 일반적인 '어떻게 하나요' 질문은 피하세요. 보안 문제는 [보안 정책](https://github.com/grafana/grafana/security/policy)을 따르세요.
- **Grafana 커뮤니티 포럼**: 질문, 문제 해결, 모범 사례, 플러그인 개발 Q&A, 초기 아이디어 논의에 사용합니다. 포럼은 검색 가능한 공개 지식 베이스를 만들어 같은 문제와 질문이 있는 다른 사람을 돕습니다. 확실하지 않다면 여기에서 시작하세요: [Grafana 커뮤니티 포럼](https://community.grafana.com/).
- **Grafana 커뮤니티 Slack**: 빠르고 시급한 대화와 네트워킹에 사용합니다. 긴 문제 해결이나 결정에는 Slack에 의존하지 마세요. 공개 기록이 남도록 결과를 포럼 주제나 GitHub 이슈/PR에 다시 공유하세요: [Grafana 커뮤니티 Slack](https://slack.grafana.com).

!!! note

    **어디에서 시작해야 할지 모르겠나요?** 포럼에 새 주제를 여세요! GitHub 이슈나 풀 리퀘스트가 더 적절하다면 유지 관리자와 커뮤니티 구성원이 안내해 줄 것입니다.

## 기술적으로 기여하기

코드부터 플러그인, 커뮤니티 지원까지 Grafana에 기여할 방법을 선택하세요.

### Grafana에 코드로 기여하기

- [Grafana에 기여하기](https://github.com/grafana/grafana/blob/main/CONTRIBUTING.md)는 기여 과정과 커뮤니티 리소스를 소개합니다.
- [개발자 안내](https://github.com/grafana/grafana/blob/main/contribute/developer-guide.md)는 환경을 설정하고 개발 모드로 Grafana를 실행하는 방법을 보여 줍니다.
- [아키텍처 안내](https://github.com/grafana/grafana/tree/main/contribute/architecture)는 Grafana의 배경 아키텍처를 설명합니다.
- [풀 리퀘스트 만들기](https://github.com/grafana/grafana/blob/main/contribute/create-pull-request.md)는 명확하고 설명이 충실한 풀 리퀘스트를 준비하는 과정을 안내합니다.
- 처음 맡기 좋은 작업을 찾으려면 모든 [이슈](https://github.com/grafana/grafana/issues)를 둘러보세요. [help wanted](https://github.com/grafana/grafana/issues?q=is%3Aopen+is%3Aissue+label%3A%22help+wanted%22)로 필터링할 수도 있습니다.
- Grafana 백엔드와 프로그래밍 방식으로 상호 작용하려면 [REST API](../api-reference/http-api/index.md)를 사용하세요.

### 플러그인 개발하기

- [플러그인 개발 안내](https://grafana.com/developers/plugin-tools)를 읽고 플러그인 유형을 선택하고, 프로젝트 골격을 만들고, 로컬에서 개발하세요.

### 코드 없이 기여하기

- [버그 보고 템플릿](https://github.com/grafana/grafana/issues/new?template=0-bug-report.yaml)으로 버그를 보고하고 재현 단계를 포함하세요.
- 개선을 제안하려면 [기능 요청](https://github.com/grafana/grafana/issues/new?template=1-feature_requests.md)을 제출하세요.
- [문서 기여 안내](https://github.com/grafana/grafana/blob/main/contribute/documentation)를 참고하여 문서를 개선하세요.
- 열린 이슈를 검토하고, 레이블을 지정하고, 명확히 하여 [이슈 분류](https://github.com/grafana/grafana/blob/main/contribute/triage-issues.md)를 도와주세요.
- [보안 정책](https://github.com/grafana/grafana/security/policy)에 따라 보안 취약점을 보고하세요.

## 모범 사례와 스타일

[스타일 안내](https://www.github.com/grafana/grafana/tree/main/contribute/style-guides)는 모범 사례를 포함하여 프런트엔드, 백엔드, 문서 등에 대한 Grafana 스타일을 설명합니다. 편집이나 코딩을 시작하기 전에 꼭 읽어 보세요!

- [백엔드 스타일 안내](https://github.com/grafana/grafana/blob/main/contribute/backend/style-guide.md)는 앞으로 Go 코드를 어떻게 작성하고자 하는지 설명합니다.

- [문서 스타일 안내](https://grafana.com/docs/writers-toolkit/write/style-guide/)는 Grafana 제품을 위해 작성된 모든 문서에 적용됩니다.

- [엔드투엔드 테스트 프레임워크](https://github.com/grafana/grafana/blob/main/contribute/style-guides/e2e.md)는 Grafana e2e 테스트에 대한 지침을 제공합니다.

- [프런트엔드 스타일 안내](https://github.com/grafana/grafana/blob/main/contribute/style-guides/frontend.md)는 Grafana를 위한 React 개발의 규칙과 지침을 제공합니다.

- [Redux 프레임워크](https://github.com/grafana/grafana/blob/main/contribute/style-guides/redux.md)는 Grafana가 Redux 상용구 코드를 처리하는 방법을 설명합니다.

- [Grafana 스타일링](https://github.com/grafana/grafana/blob/main/contribute/style-guides/styling.md)은 Emotion으로 React 컴포넌트를 스타일링하는 방법을 자세히 설명합니다.

- [Grafana 테마](https://github.com/grafana/grafana/blob/main/contribute/style-guides/themes.md)는 Grafana 코드에서 테마와 ThemeContext를 사용하는 방법을 설명합니다.
