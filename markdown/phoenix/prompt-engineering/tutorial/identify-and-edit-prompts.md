<!-- 원문: https://arize.com/docs/phoenix/prompt-engineering/tutorial/identify-and-edit-prompts | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프롬프트 찾기와 편집하기

트레이스에서 잘못된 분류를 찾고, 플레이그라운드에서 프롬프트를 고치고, 각 프롬프트 버전을 저장합니다.

이 부분에서는 잘못된 분류를 일으키는 프롬프트를 찾아 고칩니다. 마지막에는 저장된 `support-classifier` 프롬프트 버전이 두 개 있고, 코드가 새 버전을 불러옵니다.

다음 작업을 수행합니다.

1. **트레이스에서 실패한 스팬을 찾습니다.**
2. **원래 프롬프트를 Phoenix에 저장합니다.**
3. **플레이그라운드에서 프롬프트를 편집하고 테스트합니다.**
4. **편집한 프롬프트를 코드로 불러옵니다.**

1. **트레이스에서 잘못된 스팬 찾기**

    이 단계에서는 모델이 실수한 스팬을 찾습니다.

    [동영상: 쿼리 calendar sync eats my events의 트레이스를 열고, 출력이 Technical Bug Report인 첫 번째 ChatCompletion 스팬을 여는 모습](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/prompt-engineering/tutorial/locate-bad-span.mp4)

    *쿼리의 트레이스를 연 다음 첫 번째 ChatCompletion 스팬을 열어 분류를 봅니다*

    예제 앱은 지원 에이전트입니다. 에이전트는 고객 쿼리를 분류하고, 관련 지침을 가져오고, 응답을 작성합니다. 에이전트의 파이프라인은 다음과 같습니다.

    ```
    Support Query → Classification → Guideline Retrieval → Response Generation → Response
    ```

    **튜토리얼 노트북에서 "Build and Trace Support Agent" 섹션을 실행하세요.**

    Phoenix를 열고 프로젝트의 트레이스로 이동합니다. 트레이스를 클릭하면 전체 파이프라인을 볼 수 있습니다.

    첫 번째 `ChatCompletion` 스팬을 클릭합니다. 이것이 분류 단계입니다. 스팬에는 다음이 표시됩니다.

    * 범주 목록이 있는 시스템 프롬프트
    * 사용자의 지원 쿼리
    * 분류 출력

    잘못된 분류를 찾습니다. 이 예제에서 에이전트는 쿼리 "calendar sync eats my events"를 **Technical Bug Report**로 분류했습니다. 캘린더 동기화는 통합 문제이므로 올바른 클래스는 **Integration Help**입니다. 분류기는 더 구체적인 클래스를 선택해야 합니다.

2. **플레이그라운드에서 스팬 재생하기와 프롬프트 편집하기**

    이 단계에서는 플레이그라운드에서 스팬을 재생하고, 프롬프트를 편집하고, 출력이 올바른지 확인합니다.

    [동영상: 플레이그라운드에서 스팬을 열고, 프롬프트를 support-classifier로 저장하고, 시스템 메시지에 Integration Help 지시를 추가하고, 새 모델을 선택하고, 스팬을 다시 실행해 Integration Help 출력을 얻고, 버전 2를 저장하는 모습](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/prompt-engineering/tutorial/replay-span-edit-prompt.mp4)

    *스팬을 재생하고, 원래 프롬프트를 저장하고, 지시를 추가하고, 다시 실행하고, 편집을 새 버전으로 저장합니다*

    **Playground**를 클릭합니다. Phoenix가 프롬프트 플레이그라운드에서 스팬을 엽니다.

    플레이그라운드의 모든 기능은 [플레이그라운드 사용하기](../how-to-prompts/using-the-playground.md)를 참고하세요.

    ### 원래 프롬프트 저장하기

    변경하기 전에 원래 프롬프트를 저장합니다. 비교를 위한 기준선으로 사용합니다.

    플레이그라운드에서 **Save Prompt**를 클릭합니다. 이름 `support-classifier`를 입력합니다.

    ### 프롬프트 편집과 스팬 다시 실행하기

    두 가지를 변경합니다.

    * 프롬프트에 다음 규칙을 추가합니다.

    ```
    "If a support query is a technical bug but is seen in a sync/integration, classify it as 'Integration Help' rather than 'Technical Bug Report'"
    ```

    * 모델을 `gpt-5.1`로 바꿉니다.

    스팬을 다시 실행합니다. **이제 분류가 올바릅니다.**

    ### 편집한 프롬프트를 새 프롬프트 버전(버전 2)으로 저장하기

    편집한 프롬프트를 새 버전으로 저장합니다.

    **Save Prompt**를 클릭합니다. 같은 프롬프트 이름 `support-classifier`를 유지합니다.

    **이제 Prompts 페이지에 프롬프트의 두 버전이 표시됩니다.**

3. **편집한 프롬프트를 코드로 다시 불러오기**

    새 프롬프트 버전을 코드로 불러옵니다.

    === "Python"

        ```python
        from phoenix.client import Client

        px_client = Client()

        # Pull the latest version
        prompt = px_client.prompts.get(prompt_identifier="support-classifier")

        # Pull a specific version by ID
        prompt = px_client.prompts.get(prompt_version_id="COPY VERSION ID FROM VERSIONS PAGE")
        ```

    태그로 불러오기 등 프롬프트를 불러오는 다른 방법은 [프롬프트 사용하기](../how-to-prompts/using-a-prompt.md)를 참고하세요.

## 요약

**에이전트의 잘못된 분류를 고쳤습니다.**\
실패한 스팬을 찾고, 플레이그라운드에서 재생하고, 프롬프트를 편집했습니다. Phoenix는 프롬프트의 두 버전을 모두 보관합니다.

## 다음 단계

[대규모로 프롬프트 테스트하기](test-prompts-at-scale.md)에서는 전체 데이터셋에 프롬프트를 실행합니다. 정확도를 측정하고 가장 빈번한 오류 유형을 찾습니다.
