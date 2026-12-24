<!-- 원문: https://arize.com/docs/phoenix/prompt-engineering/overview-prompts/prompt-playground | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프롬프트 플레이그라운드

[동영상: Phoenix 플레이그라운드 작업 공간에서 docs-assistant 프롬프트의 두 버전을 docs-assistant-qa 데이터셋에 대해 실행하는 모습](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/prompt-engineering/overview-prompts/playground-dataset-2026-12.mp4)

프롬프트 플레이그라운드는 프롬프트를 반복해서 개선하고 빠르게 테스트하는 곳입니다. [다양한 AI 제공자](../how-to-prompts/configure-ai-providers.md)(OpenAI, Anthropic, Gemini, Azure)와 사용자 지정 모델 엔드포인트를 지원합니다. 작업에 맞는 프롬프트와 모델을 만들고, 실험하고, 평가하는 프롬프트 IDE로 사용하세요.

* **속도**: [프롬프트](../concepts-prompts/prompts-concepts.md#prompt), 모델, 호출 매개변수, [도구](../concepts-prompts/prompts-concepts.md#tools), 출력 형식의 변형을 빠르게 테스트합니다.

* **유연한 작업 공간**: 끌어서 옮기고 분할할 수 있는 탭에 프롬프트, 결정, 평가자, 입력, 출력, 실험을 배치하고, [레이아웃 프리셋](../how-to-prompts/using-the-playground.md#workspace-and-layout)(**Side by Side**, **Compare**, **Stacked**, **Focus**), 떠 있는 창, 접을 수 있는 패널을 사용합니다.

* **재현성**: Phoenix는 [모든 플레이그라운드 실행을 트레이스와 실험으로 기록합니다](../how-to-prompts/using-the-playground.md#playground-traces). 이후 주석을 달고 평가할 수 있습니다.

* **데이터셋**: [데이터셋 예제](../how-to-prompts/test-a-prompt.md)를 픽스처로 사용해 프롬프트 변형을 철저히 테스트하고 체계적으로 평가합니다.

* **프롬프트 관리**: 플레이그라운드에서 [프롬프트를 불러오고, 편집하고, 저장합니다](prompt-management.md).

## 다음 단계

- [플레이그라운드 사용하기](../how-to-prompts/using-the-playground.md): 프롬프트와 결정을 실행하고, 비교하고, 데이터셋에 대해 실행합니다.
