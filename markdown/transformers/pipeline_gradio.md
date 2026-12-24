<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/pipeline_gradio | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 머신러닝 앱

머신러닝 앱을 빠르고 쉽게 만들고 공유하는 라이브러리인 [Gradio](https://www.gradio.app/)는 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)과 통합되어 있어 추론용 간단한 인터페이스를 빠르게 만들 수 있습니다.

시작하기 전에 Gradio가 설치되어 있는지 확인하세요.

```py
!pip install gradio
```

작업에 맞는 파이프라인을 만든 다음 Gradio의 [Interface.from_pipeline](https://www.gradio.app/docs/gradio/interface#interface-from_pipeline) 함수에 전달해 인터페이스를 만듭니다. Gradio는 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)에 알맞은 입력과 출력 컴포넌트를 자동으로 결정합니다.

[launch](https://www.gradio.app/main/docs/gradio/blocks#blocks-launch)를 추가해 웹 서버를 만들고 앱을 시작합니다.

```py
from transformers import pipeline
import gradio as gr

pipeline = pipeline("image-classification", model="google/vit-base-patch16-224")
gr.Interface.from_pipeline(pipeline).launch()
```

웹 앱은 기본적으로 로컬 서버에서 실행됩니다. 다른 사용자와 앱을 공유하려면 [launch](https://www.gradio.app/main/docs/gradio/blocks#blocks-launch)에서 `share=True`로 설정해 임시 공개 링크를 생성하세요. 더 영구적인 방법으로는 Hugging Face [Spaces](https://hf.co/spaces)에서 앱을 호스팅하세요.

```py
gr.Interface.from_pipeline(pipeline).launch(share=True)
```

아래의 Space는 위의 코드로 만들어 Spaces에서 호스팅한 것입니다.

[데모](https://stevhliu-gradio-pipeline-demo.hf.space)
