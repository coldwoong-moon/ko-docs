<!-- 원문: https://arize.com/docs/phoenix/resources/frequently-asked-questions/langfuse-alternative-arize-phoenix-vs-langfuse-key-differences | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Langfuse 대안? Arize Phoenix와 Langfuse의 주요 차이점

## Arize Phoenix와 Langfuse의 차이는 무엇인가요?

Langfuse의 기능은 언뜻 Arize Phoenix와 비슷합니다. 두 도구 모두 개발과 프로덕션에서 추적, 평가, 실험, 프롬프트 관리를 지원합니다. 하지만 자세히 살펴보면 몇 가지 눈에 띄는 차이가 있습니다.

1. **Phoenix는 Langfuse보다 셀프 호스팅이 훨씬 쉽습니다**. Langfuse는 Clickhouse, Redis, S3를 별도로 설정하고 연결해야 합니다. Phoenix는 단일 docker 컨테이너로 바로 호스팅할 수 있습니다.
2. **Langfuse는 트레이스 생성을 외부 계측 라이브러리에 의존합니다**. Arize는 계측을 위해 OpenTelemetry와 함께 동작하는 자체 계층을 유지 관리합니다.
3. **Phoenix는 Arize AI의 지원을 받습니다**. Phoenix 사용자는 언제든지 추가 기능, 고객 성공 조직, 정보 보안 팀, 전담 지원이 있는 Arize AX로 옮겨 갈 수 있습니다. 한편 Phoenix는 생태계에서 가장 좋은 완전한 오픈 소스 솔루션을 제공하는 데 온전히 집중할 수 있습니다.

## 셀프 호스팅의 편의성

Langfuse를 셀프 호스팅하려면 다음을 설정하고 유지 관리해야 합니다.

* 분석용 **ClickHouse** 데이터베이스
* 캐싱과 백그라운드 작업용 **Redis**
* 로그와 아티팩트용 **S3** 호환 저장소

반면 Arize Phoenix는 단일 Docker 컨테이너로 시작할 수 있습니다. 외부 서비스를 이어 붙일 필요가 없습니다. Phoenix는 실험과 프로덕션 모니터링 모두에서 간단히 가져다 쓸 수 있도록 설계되었습니다. 필요한 것이 모두 포함된 이 철학 덕분에 더 빠르게 도입하고 더 쉽게 유지 관리할 수 있습니다.

## 계측 방식

Langfuse는 자체 계측 계층을 제공하지 않습니다. 대신 개발자가 서드파티 라이브러리를 통합해 트레이스 데이터를 생성하고 보내는 데 의존합니다.

Phoenix는 다른 방식을 취합니다. 자체 OpenTelemetry 호환 계측 계층인 [**OpenInference**](https://openinf.dev/)를 포함하고 유지 관리합니다.

실제로 Langfuse는 옵션 중 하나로 OpenInference 추적을 지원합니다. 즉 Langfuse를 사용하려면 계측 제공자에 대한 추가 의존성이 하나 이상 필요합니다.

## Arize AI의 지원

Phoenix는 생태계에서 가장 앞서 있고 가장 많은 투자를 받은 AI 관측성 제공자인 [Arize AI](https://arize.com/?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=langfuse-alternative-arize-phoenix-vs-langfuse-key-differences)의 지원을 받습니다.

Arize Phoenix는 완전한 LLM 관측성 솔루션을 목표로 합니다. 하지만 셀프 호스팅을 원하지 않거나 사용자 지정 대시보드, 전담 지원, HIPAA 준수 같은 추가 기능이 필요한 사용자에게는 Arize AX로 매끄럽게 업그레이드하는 경로가 있습니다.

Arize의 성공 덕분에 Phoenix는 크게 상업화될 필요가 없습니다. LLM 관측성과 평가를 위한 최고의 오픈 소스 솔루션을 제공하는 데 온전히 집중할 수 있습니다.

## 기능 비교

| 기능                | Arize Phoenix | Arize AX    | Langfuse    |
| :----------------------- | :------------- | :----------- | :----------- |
| 오픈 소스             | ✅             |  | ✅           |
| 추적                | ✅             | ✅           | ✅           |
| 자동 계측    | ✅             | ✅           |  |
| 오프라인 평가           | ✅             | ✅           | ✅           |
| 프로젝트 평가자(온라인 평가) | ✅ | ✅ | ✅ |
| 실험         | ✅             | ✅           | ✅           |
| 프롬프트 관리       | ✅             | ✅           | ✅           |
| 프롬프트 플레이그라운드       | ✅             | ✅           | ✅           |
| 데이터셋에서 프롬프트 실행 | ✅             | ✅           | ✅           |
| 내장 평가자     | ✅             | ✅           | ✅           |
| 에이전트 평가       | ✅             | ✅           |  |
| 사람 주석       | ✅             | ✅           | ✅           |
| 사용자 지정 대시보드       |    | ✅           | ✅           |
| 워크스페이스              |    | ✅           |  |
| 시맨틱 쿼리       |    | ✅           |  |
| Copilot 어시스턴트       | ✅             | ✅           |  |

## 마무리

Langfuse와 Arize Phoenix 중에서 고른다면 적합한 도구는 필요에 따라 달라집니다. Langfuse는 세련된 UI와 탄탄한 커뮤니티 동력을 갖추고 있지만 호스팅에 마찰이 있습니다. Arize Phoenix는 더 개방적이고 개발자 친화적인 경험을 제공하며, 특히 계측과 평가 도구가 내장된 단일 컨테이너 솔루션을 원하는 사용자에게 알맞습니다.

## 다음 단계

- [Phoenix 시작하기](../../get-started.md): 로컬, 컨테이너, 또는 자체 인프라에서 Phoenix를 실행합니다.
