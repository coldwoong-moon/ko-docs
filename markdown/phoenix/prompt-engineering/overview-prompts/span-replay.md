<!-- 원문: https://arize.com/docs/phoenix/prompt-engineering/overview-prompts/span-replay | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 스팬 재생

프롬프트 플레이그라운드에서 애플리케이션의 LLM 스팬을 재생합니다

[동영상: 시스템 메시지에 지시를 추가한 뒤 Phoenix 플레이그라운드에서 support-agent LLM 스팬을 재생하는 모습](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/prompt-engineering/overview-prompts/span-replay.mp4)

*애플리케이션에서 추적된 LLM 스팬을 플레이그라운드에서 직접 재생합니다*

**스팬 재생**을 사용하면 여러 단계로 된 LLM 체인으로 돌아가 한 단계를 재생하고, 변경하면 더 나은 결과가 나오는지 확인할 수 있습니다. Phoenix가 저장하는 모든 LLM 스팬을 프롬프트 플레이그라운드로 불러와 재생할 수 있습니다. 재생은 LLM 시스템의 성능을 디버깅하고 개선하는 데 도움이 됩니다. LLM 제공자의 출력을 비교하고, 모델 매개변수를 변경하고, 프롬프트 텍스트를 변경하는 등의 작업을 할 수 있습니다.

Phoenix는 플레이그라운드가 생성하는 채팅 완성을 자동으로 계측합니다. 기록된 스팬은 플레이그라운드에서 바로 재생할 수 있습니다.

스팬을 재생하고 프롬프트를 편집하는 단계별 설명은 [프롬프트 식별하고 편집하기](../tutorial/identify-and-edit-prompts.md)를 참고하세요.

## 다음 단계

- [pytest로 CI에서 평가하기](../../evaluation/integrations/pytest.md): 평가를 테스트로 실행해 회귀가 CI 작업을 실패시키게 합니다.
- [플레이그라운드 사용하기](../how-to-prompts/using-the-playground.md): 재생한 프롬프트를 편집하고 버전을 나란히 비교합니다.
