<!-- 원문: https://arize.com/docs/phoenix/prompt-engineering/overview-prompts | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프롬프트

[동영상: Phoenix 플레이그라운드에서 docs-assistant 프롬프트의 최신 버전과 프로덕션 버전을 나란히 비교하는 모습](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/prompt-engineering/playground-compare.mp4)

*플레이그라운드에 나란히 놓인 프롬프트의 두 버전*

Phoenix의 프롬프트 엔지니어링은 애플리케이션이 LLM에 보내는 프롬프트를 만들고, 저장하고, 변경하는 것을 돕습니다. 프롬프트를 체계적으로 관리하면 재사용하고, 일관성을 유지하고, 다양한 모델과 입력에서 변형을 테스트할 수 있습니다.

AI 애플리케이션은 전통적인 소프트웨어와 다릅니다. 비결정적이며, 자연어를 사용해 컨텍스트를 제공하고 모델 출력을 유도합니다. **프롬프트**는 프로그램에 담긴 자연어와 모델 매개변수입니다.

더 나은 프롬프트는 애플리케이션의 동작에 가장 큰 영향을 주는 변경인 경우가 많습니다. 하지만 프롬프트 변경에는 위험이 있습니다. 각 변경이 의도한 효과를 내고 회귀를 일으키지 않는다고 확신할 수 있어야 합니다. Phoenix의 기능은 배포하기 전에 프롬프트 변경을 테스트하도록 돕습니다.

시작하려면 [실험 실행하기](../get-started/get-started-experiments.md)를 참고하세요.

## 프롬프트 엔지니어링 기능

* [프롬프트 관리](overview-prompts/prompt-management.md): 애플리케이션이 LLM에 보내는 프롬프트를 만들고, 저장하고, 변경하고, 배포합니다.

* [프롬프트 플레이그라운드](overview-prompts/prompt-playground.md): 다양한 프롬프트, 모델, 호출 매개변수를 시도하고 트레이스와 실험으로 진행 상황을 추적합니다.

* [스팬 재생](overview-prompts/span-replay.md): 워크플로의 LLM 단계나 라우터 쿼리처럼 애플리케이션의 LLM 호출을 다시 실행합니다. 호출을 변경하면 더 나은 결과가 나오는지 확인하세요.

* [코드 속 프롬프트](overview-prompts/prompts-in-code.md): Phoenix 클라이언트 SDK를 사용해 서로 다른 애플리케이션과 환경에서 프롬프트를 동기화된 상태로 유지합니다.

## 다음 단계

- [프롬프트 만들기](how-to-prompts/create-a-prompt.md): 플레이그라운드나 클라이언트로 프롬프트를 만들고 저장합니다.
- [플레이그라운드 사용하기](how-to-prompts/using-the-playground.md): 데이터셋에 대해 프롬프트를 실행하고 버전을 나란히 비교합니다.
- [프롬프트 개념](concepts-prompts/prompts-concepts.md): 템플릿, 버전, 태그, 도구, 응답 형식을 다룹니다.
