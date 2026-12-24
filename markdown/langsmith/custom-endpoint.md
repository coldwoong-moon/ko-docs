<!-- 원문: https://docs.langchain.com/langsmith/custom-endpoint | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 지정 모델에 연결하기

플레이그라운드에서는 자체 사용자 지정 모델을 사용할 수 있습니다. LangChain 애플리케이션을 서빙하는 오픈 소스 라이브러리인 [LangServe](https://github.com/langchain-ai/langserve)로 모델의 API를 노출하는 모델 서버를 배포할 수 있습니다. 내부적으로 플레이그라운드는 모델 서버와 상호작용해 응답을 생성합니다.

## 사용자 지정 모델 서버 배포하기

편의를 위해 참고할 수 있는 [샘플 모델 서버](https://github.com/langchain-ai/langsmith-model-server)를 제공합니다. 샘플 모델 서버를 출발점으로 사용할 것을 적극 권장합니다.

모델이 지시형(instruct) 모델인지 채팅형 모델인지에 따라 각각 `custom_model.py` 또는 `custom_chat_model.py`를 구현해야 합니다.

## 설정 가능한 필드 추가하기

모델을 여러 매개변수로 설정할 수 있으면 유용한 경우가 많습니다. 여기에는 temperature, model\_name, max\_tokens 등이 포함될 수 있습니다.

플레이그라운드에서 모델을 설정할 수 있게 하려면 모델 서버에 설정 가능한 필드를 추가해야 합니다. 이 필드를 사용해 플레이그라운드에서 모델 매개변수를 변경할 수 있습니다.

`config.py` 파일에서 `with_configurable_fields` 함수를 구현해 설정 가능한 필드를 추가할 수 있습니다.

```python
def with_configurable_fields(self) -> Runnable:
    """Expose fields you want to be configurable in the Playground. We will automatically expose these to the
    Playground. If you don't want to expose any fields, you can remove this method."""
    return self.configurable_fields(n=ConfigurableField(
        id="n",
        name="Num Characters",
        description="Number of characters to return from the input prompt.",
    ))
```

## 플레이그라운드에서 모델 사용하기

모델 서버를 배포한 뒤에는 플레이그라운드에서 사용할 수 있습니다. 플레이그라운드로 들어가 채팅형 모델은 `ChatCustomModel`, 지시형 모델은 `CustomModel` 제공자를 선택합니다.

`URL`을 입력합니다. 플레이그라운드가 사용 가능한 엔드포인트와 설정 가능한 필드를 자동으로 감지합니다. 그런 다음 원하는 매개변수로 모델을 호출할 수 있습니다.

![플레이그라운드의 ChatCustomModel](../../langsmith/img/playground-custom-model.png.webp)

모든 것이 올바르게 설정되었다면 플레이그라운드에 모델의 응답과 `with_configurable_fields`에 지정한 설정 가능한 필드가 표시됩니다.

자세한 내용은 [나중에 사용할 수 있도록 모델 설정을 저장하는 방법](managing-model-configurations.md)을 참고하세요.
