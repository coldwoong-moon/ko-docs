<!-- 원문: https://redis.io/docs/latest/develop/ai/langcache/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis LangCache

AI 앱의 LLM 응답을 시맨틱 캐시에 저장합니다.

!!! note "참고"

    LangCache는 현재 미리 보기로 제공됩니다. 기능과 동작은 변경될 수 있습니다.

시맨틱 캐싱으로 LLM 비용을 줄이고 응답 시간을 개선하세요.

LangCache는 의미상 비슷한 프롬프트에 이전에 답변한 적이 있는지 확인하고 캐시된 응답을 즉시 반환합니다. LLM 호출이 필요하지 않습니다. 일치하는 항목이 없으면 앱은 평소대로 LLM을 호출하고 나중에 사용할 수 있도록 결과를 저장합니다.

- **[개념](concepts.md)**: 캐시 적중이 더 이상 이분법적이지 않은 이유와 유사도 임계값을 선택하는 방법

- **[빠른 시작](https://redis.io/docs/latest/operate/rc/langcache/create-service/)**: Redis Cloud에서 LangCache 서비스를 만들고 첫 API 호출하기

- **[API 및 SDK 예제](api-examples.md)**: REST, Python 또는 JS로 캐시 항목 검색, 저장, 관리하기

- **[캐시 모니터링](https://redis.io/docs/latest/operate/rc/langcache/monitor-cache/)**: Redis Cloud에서 적중률, 사용량, 성능 추적하기

## LangCache란 무엇인가요?

LangCache는 Redis Cloud에서 완전 관리형으로, 또는 자체 인프라에서 자체 관리형으로 사용할 수 있는 시맨틱 캐싱 서비스이며 다음과 같은 특징이 있습니다.

- **LLM 비용 절감**: 의미상 동등한 쿼리에 대한 중복 API 호출을 피합니다
- **응답 시간 개선**: LLM을 기다리는 대신 캐시된 답변을 밀리초 단위로 반환합니다
- **임베딩 자동 처리**: 관리할 임베딩 모델이 없습니다. LangCache가 대신 임베딩을 생성합니다
- **캐시 제어 제공**: 유사도 임계값, TTL, 제거 정책을 구성할 수 있습니다
- **모든 LLM 워크플로와 동작**: REST API와 Python/JS SDK를 기존 애플리케이션에 바로 추가할 수 있습니다

## LangCache를 사용하는 이유

### AI 애플리케이션을 위한 이점

- 반복적인 쿼리가 있는 앱의 LLM API 지출을 크게 줄입니다
- AI 어시스턴트, 챗봇, 검색 증강 생성(RAG) 파이프라인의 응답이 더 빨라집니다
- 여러 단계의 에이전트 워크플로에서 중간 결과를 캐시합니다
- AI 게이트웨이를 통해 여러 앱의 캐싱을 중앙 집중화합니다

### 개발자를 위한 이점

- API 호출 두 개로 통합합니다. LLM 전에 검색하고 LLM 후에 저장합니다
- PyPI와 npm에서 Python 및 JavaScript SDK를 사용할 수 있습니다
- Redis Cloud에 완전 관리형으로, 또는 자체 인프라에 자체 관리형으로 배포합니다
- Redis Cloud 콘솔에서 적중률과 비용 절감을 모니터링합니다

## 간단한 예제

LLM을 호출하기 전에 캐시된 응답을 검색하세요.

```json
POST /v1/caches/{cacheId}/entries/search
{
    "prompt": "What are the features of Product A?"
}
```

캐시 미스가 발생하면 LLM을 호출한 다음 결과를 저장하세요.

```json
POST /v1/caches/{cacheId}/entries
{
    "prompt": "What are the features of Product A?",
    "response": "Product A includes real-time analytics, automatic scaling, and sub-millisecond latency."
}
```

자세한 내용은 전체 [LangCache API 및 SDK 예제](api-examples.md)를 참고하세요.

## LangCache 개요

LangCache는 시맨틱 캐싱을 사용하여 반복되는 쿼리에 대한 이전 LLM 응답을 저장하고 재사용합니다. 모든 요청마다 LLM을 호출하는 대신, LangCache는 비슷한 응답이 이미 생성되어 캐시에 저장되어 있는지 확인합니다. 일치하는 항목을 찾으면 LangCache는 캐시된 응답을 즉시 반환하여 시간과 리소스를 절약합니다.

LLM을 사용하여 회사 제품에 대한 질문에 답하는 에이전트를 만든다고 가정해 보겠습니다. 사용자는 다음과 같은 질문을 할 수 있습니다.

- "제품 A의 기능은 무엇인가요?"
- "제품 A의 주요 기능을 나열해 줄 수 있나요?"
- "제품 A의 기능에 대해 알려 주세요."

이러한 프롬프트는 약간씩 다를 수 있지만 본질적으로 같은 질문입니다. LangCache는 첫 번째 프롬프트에 대한 응답을 캐시하고 비슷한 모든 프롬프트에 이를 반환하여, 각 프롬프트마다 LLM을 호출하지 않도록 도와줍니다.

캐시가 바꿔 말한 질문에 답하는 모습을 보려면 [대화형 데모](interactive-demo.md)를 사용해 보세요.

LangCache를 시맨틱 캐싱 서비스로 사용하면 다음과 같은 이점이 있습니다.

- **LLM 비용 절감**: 가장 자주 요청되는 응답을 손쉽게 저장하여 비용이 많이 드는 LLM 호출을 줄입니다.
- **더 빠른 AI 앱 응답**: 이전에 저장된 요청을 메모리에서 검색하여 더 빠른 AI 응답을 얻습니다.
- **더 간단한 배포**: 자동 임베딩 생성, 구성 가능한 제어 기능을 갖추고 데이터베이스 관리가 필요 없는 REST API를 사용하여 관리형 서비스에 접근합니다.
- **고급 캐시 관리**: 데이터 접근, 개인 정보 보호, 제거 프로토콜을 관리합니다. 사용량과 캐시 적중률을 모니터링합니다.

LangCache는 다음 사용 사례에 적합합니다.

- **AI 어시스턴트와 챗봇**: 일반적인 응답을 캐시하고 자주 묻는 질문의 지연 시간을 줄여 대화형 AI 애플리케이션을 최적화합니다.
- **RAG 애플리케이션**: 비슷한 쿼리에 대한 응답을 캐시하여 비용과 응답 시간을 모두 줄이고 검색 증강 생성 성능을 향상시킵니다.
- **AI 에이전트**: 중간 결과와 일반적인 추론 패턴을 캐시하여 여러 단계의 추론 체인과 에이전트 워크플로를 개선합니다.
- **AI 게이트웨이**: 중앙 집중식 AI 게이트웨이 서비스에 LangCache를 통합하여 여러 애플리케이션의 LLM 비용을 관리하고 제어합니다.

### LangCache로 LLM 비용 절감하기

LangCache는 응답을 캐시하고 반복되는 API 호출을 피하여 LLM 비용을 줄입니다. 응답이 캐시에서 제공되면 출력 토큰 비용을 지불하지 않습니다. 입력 토큰 비용은 일반적으로 임베딩 및 저장 비용으로 상쇄됩니다.

캐시된 응답마다 출력 토큰 비용이 절약됩니다. LangCache를 사용한 월간 절감액을 계산하려면 다음 공식을 사용할 수 있습니다.

```bash
Est. monthly savings with LangCache = 
    (Monthly output token costs) × (Cache hit rate)
```

출력을 다시 생성하는 비용을 지불하지 않으므로, LangCache에서 제공하는 요청이 많을수록 더 많이 절약됩니다.

다음은 예시입니다.

- 월간 LLM 지출: $200
- 지출 중 출력 토큰의 비율: 60%
- 출력 토큰 비용: $200 × 60% = $120
- 캐시 적중률: 50%
- 예상 절감액: $120 × 50% = 월 $60

!!! note "참고"

    위의 공식과 수치는 월간 절감액의 대략적인 추정치를 제공합니다. 실제 절감액은 사용량에 따라 달라집니다.

[LangCache 절감액 계산기](https://redis.io/calculator/langcache/)를 사용하여 LangCache로 절감할 수 있는 연간 비용을 추정할 수도 있습니다.

## LangCache 아키텍처

다음 다이어그램은 LangCache를 GenAI 앱에 통합하는 방법을 보여 줍니다.

![LangCache 프로세스 다이어그램.](../../../../../redis/img/rc_langcache-process.png.webp)

1. 사용자가 AI 앱에 프롬프트를 보냅니다.
1. 앱이 `POST /v1/caches/{cacheId}/entries/search` 엔드포인트를 통해 프롬프트를 LangCache로 보냅니다.
1. LangCache가 임베딩 모델 서비스를 호출하여 프롬프트의 임베딩을 생성합니다.
1. LangCache가 새 쿼리의 임베딩을 저장된 임베딩과 비교하여 비슷한 응답이 이미 있는지 캐시를 검색합니다.
1. 의미상 비슷한 항목을 찾으면(캐시 적중이라고도 함) LangCache가 캐시된 응답을 가져와 앱에 반환합니다. 그러면 앱이 캐시된 응답을 사용자에게 다시 보낼 수 있습니다.
1. 일치하는 항목을 찾지 못하면(캐시 미스라고도 함) 앱은 LangCache로부터 빈 응답을 받습니다. 그러면 앱이 선택한 LLM에 쿼리하여 새 응답을 생성합니다.
1. 앱이 `POST /v1/caches/{cacheId}/entries` 엔드포인트를 통해 프롬프트와 새 응답을 LangCache로 보냅니다.
1. LangCache가 나중에 사용할 수 있도록 새 응답과 함께 임베딩을 캐시에 저장합니다.

LangCache API를 사용하는 방법에 대한 자세한 내용은 [LangCache API 및 SDK 예제](api-examples.md)를 참고하세요.

## 시작하기

LangCache는 현재 다음과 같이 미리 보기로 제공됩니다.

- [Redis Cloud](https://redis.io/docs/latest/operate/rc/langcache/)의 공개 미리 보기
- Kubernetes의 자체 관리형 배포(비공개 미리 보기)
- 완전 관리형 [비공개 미리 보기](https://redis.io/langcache/)

=== "Redis Cloud"

    Redis Cloud에서 LangCache를 설정하려면 다음과 같이 합니다.

    1. Redis Cloud에서 [데이터베이스를 만듭니다](https://redis.io/docs/latest/operate/rc/databases/create-database/).
    2. Redis Cloud에서 데이터베이스에 대한 [LangCache 서비스를 만듭니다](https://redis.io/docs/latest/operate/rc/langcache/create-service/).
    3. 클라이언트 앱에서 [LangCache API를 사용합니다](https://redis.io/docs/latest/operate/rc/langcache/use-langcache/).

    LangCache를 설정한 후에는 [캐시를 보고 편집](https://redis.io/docs/latest/operate/rc/langcache/view-edit-cache/)하고 [캐시의 성능을 모니터링](https://redis.io/docs/latest/operate/rc/langcache/monitor-cache/)할 수 있습니다.

    시작하는 방법에 대한 조언은 [Redis LangCache 설정](https://www.youtube.com/watch?v=UOGhMZlZLko) 튜토리얼 동영상도 참고하세요.

=== "Self-managed (private preview)"

    자체 관리형 LangCache는 Kubernetes에 배포할 수 있으며 비공개 미리 보기로 제공됩니다. 배포, 구성, 보안, 운영에 대해서는 [자체 관리형 LangCache](https://redis.io/docs/latest/operate/rc/langcache/self-managed/)를 참고하세요.

    배포하려면 라이선스 키가 필요합니다. 접근 권한을 요청하려면 [Redis에 문의](https://redis.io/contact/)하세요.

=== "Fully-managed private preview"

    ### 사전 요구 사항

    비공개 미리 보기에서 LangCache를 사용하려면 다음이 필요합니다.

    - LLM API를 호출하는 AI 애플리케이션
    - 반복적이거나 비슷한 쿼리가 포함된 사용 사례
    - 미리 보기 단계에서 피드백을 제공하려는 의사

    ### 접근

    LangCache는 완전 관리형 서비스로 제공됩니다. 비공개 미리 보기 기간에는 다음이 적용됩니다.

    - 참여는 무료입니다
    - 사용량 제한이 적용될 수 있습니다
    - 전담 지원이 제공됩니다
    - 정기적인 피드백 세션이 진행됩니다

    ### 데이터 보안과 개인 정보 보호

    LangCache는 데이터를 사용자의 Redis 서버에 저장합니다. Redis는 사용자의 데이터에 접근하거나 이를 AI 모델 학습에 사용하지 않습니다. 이 서비스는 엔터프라이즈급 보안 및 개인 정보 보호 표준을 유지합니다.

    ### 지원

    비공개 미리 보기 참여자는 다음을 받습니다.

    - 전용 온보딩 자료
    - 문서와 튜토리얼
    - 이메일 및 채팅 지원
    - 제품 팀과의 정기적인 점검
    - 독점 로드맵 업데이트

    비공개 미리 보기 참여에 대한 자세한 내용은 [Redis LangCache 웹사이트](https://redis.io/langcache/)를 방문하세요.
