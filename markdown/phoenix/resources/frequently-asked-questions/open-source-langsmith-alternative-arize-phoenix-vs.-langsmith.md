<!-- 원문: https://arize.com/docs/phoenix/resources/frequently-asked-questions/open-source-langsmith-alternative-arize-phoenix-vs.-langsmith | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# LangSmith의 오픈 소스 대안: Arize Phoenix와 LangSmith 비교

## Arize Phoenix와 LangSmith의 차이는 무엇인가요?

LangSmith는 Arize Phoenix의 대안이 되는 또 다른 LLM 관측성 및 평가 플랫폼입니다. 두 플랫폼 모두 기본적인 추적, 평가, 프롬프트 관리, 실험 기능을 지원하지만 알아 둘 만한 주요 차이가 몇 가지 있습니다.

1. LangSmith는 **비공개 소스**이고 Phoenix는 오픈 소스입니다.
2. LangSmith는 더 넓은 LangChain 생태계의 일부이지만 LangChain을 사용하지 않는 애플리케이션도 지원합니다. **Phoenix는 프레임워크에 전혀 구애받지 않습니다**.
3. **셀프 호스팅은 LangSmith에서 유료 기능**이지만 Phoenix에서는 무료입니다.
4. **Phoenix는 Arize AI의 지원을 받습니다**. Phoenix 사용자는 언제든지 추가 기능, 고객 성공 조직, 정보 보안 팀, 전담 지원이 있는 Arize AX로 옮겨 갈 수 있습니다. 한편 Phoenix는 생태계에서 가장 좋은 완전한 오픈 소스 솔루션을 제공하는 데 온전히 집중할 수 있습니다.

## 오픈 소스와 비공개 소스

첫 번째이자 가장 근본적인 차이는 **LangSmith가 비공개 소스**인 반면 **Phoenix는 완전한 오픈 소스**라는 점입니다.

즉 Phoenix 사용자는 플랫폼을 사용하고, 수정하고, 통합하는 방식을 완전히 통제할 수 있습니다. 맞춤 규정 준수 요구 사항이 있는 기업 환경에서 실행하든 새로운 에이전트 워크플로를 만들든, 오픈 소스 도구는 비공개 플랫폼이 도저히 따라올 수 없는 수준의 유연성과 투명성을 제공합니다.

반면 LangSmith 사용자는 벤더의 로드맵과 가격 모델에 의존하며, 기반 시스템을 살펴보거나 수정할 수 있는 능력이 제한됩니다.

## 생태계 종속과 생태계 독립

**LangSmith는 LangChain 생태계와 긴밀하게 통합되어 있습니다**. 기술적으로는 LangChain이 아닌 애플리케이션도 지원하지만 경험은 LangChain 네이티브 워크플로에 최적화되어 있습니다.

**Phoenix는 처음부터 프레임워크에 구애받지 않도록 설계되었습니다**. OpenInference 계측 계층 덕분에 LangChain, LlamaIndex, CrewAI, SmolAgents 같은 인기 있는 오케스트레이션 도구와 사용자 지정 에이전트를 지원합니다. 따라서 여러 에이전트/오케스트레이션 프레임워크를 살펴보는 팀이나 단순히 벤더 종속을 피하고 싶은 팀에게 Phoenix가 더 나은 선택입니다.

## 셀프 호스팅: 무료와 유료

데이터 프라이버시부터 성능까지 어떤 이유로든 셀프 호스팅이 필수라면 **Phoenix는 이를 기본으로, 무료로 제공합니다**. 라이선스 키나 유료 장벽 없이 단일 Docker 컨테이너로 전체 플랫폼을 시작할 수 있습니다.

**반면 LangSmith에서는 셀프 호스팅 옵션을 사용하려면 유료 요금제가 필요합니다**. 이는 도구를 평가하는 팀이나 초기 단계의 팀, 특히 첫날부터 데이터에 대한 통제권을 유지하려는 팀에 장벽이 될 수 있습니다.

## Arize AI의 지원

Phoenix는 생태계에서 가장 앞서 있고 가장 많은 투자를 받은 AI 관측성 제공자인 [Arize AI](https://arize.com/?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=open-source-langsmith-alternative-arize-phoenix-vs-langsmith)의 지원을 받습니다.

Arize Phoenix는 완전한 LLM 관측성 솔루션을 목표로 합니다. 하지만 셀프 호스팅을 원하지 않거나 사용자 지정 대시보드, 전담 지원, HIPAA 준수 같은 추가 기능이 필요한 사용자에게는 **Arize AX로 매끄럽게 업그레이드하는 경로**가 있습니다.

Arize의 성공 덕분에 Phoenix는 크게 상업화될 필요가 없습니다. LLM 관측성과 평가를 위한 최고의 오픈 소스 솔루션을 제공하는 데 온전히 집중할 수 있습니다.

## 기능 비교

| 기능                | Arize Phoenix | Arize AX    | LangSmith    |
| :----------------------- | :------------- | :----------- | :------------ |
| 오픈 소스             | ✅             |  |              |
| 추적                | ✅             | ✅           | ✅            |
| 자동 계측    | ✅             | ✅           |   |
| 오프라인 평가           | ✅             | ✅           | ✅            |
| 프로젝트 평가자(온라인 평가) | ✅ | ✅ | ✅ |
| 실험         | ✅             | ✅           | ✅            |
| 프롬프트 관리       | ✅             | ✅           | ✅            |
| 프롬프트 플레이그라운드       | ✅             | ✅           | ✅            |
| 데이터셋에서 프롬프트 실행 | ✅             | ✅           | ✅|
| 내장 평가자     | ✅             | ✅           | ✅            |
| 에이전트 평가       | ✅             | ✅           | ✅            |
| 사람 주석       | ✅             | ✅           | ✅            |
| 사용자 지정 대시보드       |    | ✅           | ✅            |
| 워크스페이스              |    | ✅           |   |
| 시맨틱 쿼리       |    | ✅           |   |
| Copilot 어시스턴트       | ✅             | ✅           | ✅            |

## 마무리

LangSmith는 LangChain 생태계에 전념하고 비공개 소스 플랫폼을 편하게 여기는 팀에게 좋은 선택입니다. 하지만 개방성, 프레임워크 유연성, 마찰이 적은 도입을 중요하게 여기는 사용자에게는 Arize Phoenix가 더 접근하기 쉽고 확장성 있는 관측성 솔루션으로 돋보입니다.

## 다음 단계

- [Phoenix 시작하기](../../get-started.md): 로컬, 컨테이너, 또는 자체 인프라에서 Phoenix를 실행합니다.
