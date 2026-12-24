<!-- 원문: https://docs.ragas.io/en/stable/howtos/customizations/metrics/tracing/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 관측 가능성 도구로 평가를 추적하고 기록하기

LLM의 결과를 기록하고 추적하는 것은 언어 모델 기반의 모든 애플리케이션에서 중요합니다. 이 문서는 Ragas로 추적하는 방법에 관한 튜토리얼입니다. Ragas는 LangSmith, wandb, Opik 등 다양한 추적기를 쉽게 연결할 수 있게 해 주는 `callbacks` 기능을 제공합니다. 이 노트북에서는 추적에 LangSmith를 사용합니다.

LangSmith를 설정하려면 필요한 환경 변수 몇 개를 설정해야 합니다. 자세한 내용은 [문서](https://docs.smith.langchain.com/)를 참고하세요.

```bash
export LANGCHAIN_TRACING_V2=true
export LANGCHAIN_ENDPOINT=https://api.smith.langchain.com
export LANGCHAIN_API_KEY=<your-api-key>
export LANGCHAIN_PROJECT=<your-project>  # if not specified, defaults to "default"
```

이제 LangChain에서 필요한 추적기를 임포트해야 합니다. 여기서는 `LangChainTracer`를 사용하지만, [WandbTracer](https://python.langchain.com/docs/integrations/providers/wandb_tracing)나 [OpikTracer](https://comet.com/docs/opik/tracing/integrations/ragas?utm_source=ragas&utm_medium=docs&utm_campaign=opik&utm_content=tracing_how_to)처럼 LangChain이 지원하는 어떤 추적기든 비슷하게 사용할 수 있습니다.

```python
# LangSmith
from langchain.callbacks.tracers import LangChainTracer

tracer = LangChainTracer(project_name="callback-experiments")
```

이제 `evaluate`를 호출할 때 `callbacks` 매개변수에 추적기를 전달합니다.

```python
from ragas import EvaluationDataset
from datasets import load_dataset
from ragas.metrics import LLMContextRecall

dataset = load_dataset("vibrantlabsai/amnesty_qa", "english_v3")

dataset = EvaluationDataset.load_from_hf(dataset["eval"])
evaluate(dataset, metrics=[LLMContextRecall()], callbacks=[tracer])
```

```text
{'context_precision': 1.0000}
```
<figure markdown="span">
  ![Tracing with LangSmith](../../../../../ragas/_static/imgs/trace-langsmith.png.webp)
  <figcaption>LangSmith로 추적하기</figcaption>
</figure>


LangChain의 `BaseCallbackHandler`를 사용해 자신만의 사용자 지정 콜백을 작성할 수도 있습니다. 자세한 내용은 [여기](https://www.notion.so/Docs-logging-and-tracing-6f21cde9b3cb4d499526f48fd615585d?pvs=21)를 참고하세요.
