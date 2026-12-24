<!-- 원문: https://deepeval.com/guides/guides-using-custom-embedding-models | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용자 지정 임베딩 모델 사용하기

`deepeval` 전체에서 임베딩 모델을 사용하는 것은 합성 데이터 생성을 위한 `Synthesizer`의 `generate_goldens_from_docs()` 메서드뿐입니다. 문서에서 골든을 생성하기 위해 `Synthesizer`가 코사인 유사도를 사용해 데이터 합성에 필요한 관련 컨텍스트를 생성하기 때문입니다.

이 안내서는 말 그대로 **모든** 임베딩 모델을 사용해, 합성 데이터 생성에 필요한 컨텍스트를 문서에서 추출하는 방법을 알려 줍니다.

!!! tip "설정 유지하기"
    선택적 `--save` 플래그로 CLI 설정을 유지할 수 있습니다.
    [플래그와 구성 -> CLI 설정 유지하기](../docs/evaluation-flags-and-configs.md#persisting-cli-settings-with---save)를 참고하세요.

### Azure OpenAI 사용하기

CLI에서 다음 명령을 실행해 Azure의 OpenAI 임베딩 모델을 사용할 수 있습니다.

```bash
deepeval set-azure-openai \
    # e.g. https://example-resource.azure.openai.com/
    --base-url=<endpoint> \
    # e.g. gpt-4.1
    --model=<model_name> \
    # e.g. Test Deployment
    --deployment-name=<deployment_name> \
    # e.g. 2025-01-01-preview
    --api-version=<api_version> \
    --model-version=<model_version> # e.g. 2024-11-20
```

그런 다음 다음을 실행해 Azure OpenAI 임베더를 설정하세요.

```bash
deepeval set-azure-openai-embedding --deployment-name=<embedding_deployment_name>
```

!!! tip "알고 계셨나요?"
    첫 번째 명령은 `deepeval`이 전역적으로 Azure OpenAI LLM을 사용하도록 구성하고, 두 번째 명령은 `deepeval`이 전역적으로 Azure OpenAI의 임베딩 모델을 사용하도록 구성합니다.

### Ollama 모델 사용하기

Ollama가 제공하는 로컬 모델을 사용하려면 다음 명령을 사용하세요.

```bash
deepeval set-ollama --model=<model_name>
```

여기서 model_name은 `ollama list`를 실행하면 나타나는 LLM 중 하나입니다. 로컬 LLM 모델 사용을 중단하고 일반 OpenAI로 돌아가려면 다음을 실행하기만 하면 됩니다.

```bash
deepeval unset-ollama
```

그런 다음 다음을 실행해 로컬 임베딩 모델을 설정하세요.

```bash
deepeval set-ollama-embeddings --model=<embedding_model_name>
```

기본 OpenAI 임베딩으로 되돌리려면 다음을 실행하세요.

```bash
deepeval unset-ollama-embeddings
```

### 로컬 LLM 모델 사용하기

vLLM이나 LM Studio처럼 OpenAI API 호환 엔드포인트를 제공하는 로컬 LLM 공급자가 여럿 있습니다. CLI에서 몇 가지 매개변수를 설정하면 `deepeval`과 함께 사용할 수 있습니다. 이런 공급자를 구성하려면 서비스가 실행 중인 기본 URL을 제공해야 합니다. 기본 URL로 가장 널리 쓰이는 것은 다음과 같습니다.

- LM Studio: `http://localhost:1234/v1/`
- vLLM: `http://localhost:8000/v1/`

예를 들어 LM Studio의 로컬 모델을 사용하려면 다음 명령을 사용하세요.

```bash
deepeval set-local-model --model=<model_name> \
    --base-url="http://localhost:1234/v1/"
```

그런 다음 다음을 실행해 로컬 임베딩 모델을 설정하세요.

```bash
deepeval set-local-embeddings --model=<embedding_model_name> \
    --base-url="http://localhost:1234/v1/"
```

기본 OpenAI 임베딩으로 되돌리려면 다음을 실행하세요.

```bash
deepeval unset-local-embeddings
```

LLM 모델과 임베딩 모델의 사용 가능 여부 및 기본 URL에 대한 추가 지침은 공급자의 문서를 참고하세요.

### 사용자 지정 임베딩 모델 만들어 사용하기

또는 기본 `DeepEvalBaseEmbeddingModel` 클래스를 상속하여 코드에서 사용자 지정 임베딩 모델을 만들 수도 있습니다. 다음은 같은 사용자 지정 Azure OpenAI 임베딩 모델을 사용하되, langchain의 `langchain_openai` 모듈로 코드에서 만드는 예제입니다.

```python
from typing import List, Optional
from langchain_openai import AzureOpenAIEmbeddings
from deepeval.models import DeepEvalBaseEmbeddingModel

class CustomEmbeddingModel(DeepEvalBaseEmbeddingModel):
    def __init__(self):
        pass

    def load_model(self):
        return AzureOpenAIEmbeddings(
            openai_api_version="...",
            azure_deployment="...",
            azure_endpoint="...",
            openai_api_key="...",
        )

    def embed_text(self, text: str) -> List[float]:
        embedding_model = self.load_model()
        return embedding_model.embed_query(text)

    def embed_texts(self, texts: List[str]) -> List[List[float]]:
        embedding_model = self.load_model()
        return embedding_model.embed_documents(texts)

    async def a_embed_text(self, text: str) -> List[float]:
        embedding_model = self.load_model()
        return await embedding_model.aembed_query(text)

    async def a_embed_texts(self, texts: List[str]) -> List[List[float]]:
        embedding_model = self.load_model()
        return await embedding_model.aembed_documents(texts)

    def get_model_name(self):
        "Custom Azure Embedding Model"
```

사용자 지정 임베딩 모델을 만들 때는 **항상** 다음을 지켜야 합니다.

- `DeepEvalBaseEmbeddingModel`을 상속합니다.
- 사용자 지정 모델 이름을 나타내는 문자열을 반환하기만 하는 `get_model_name()` 메서드를 구현합니다.
- 모델 객체 인스턴스를 반환하는 일을 담당하는 `load_model()` 메서드를 구현합니다.
- 임베딩할 텍스트로 `str` 타입의 매개변수를 **단 하나만** 받고 `List[float]` 타입의 벡터를 반환하는 `embed_text()` 메서드를 구현합니다. 이 예제에서는 임베딩된 텍스트에 접근하기 위해 `embedding_model.embed_query(prompt)`를 호출했지만, 사용자 지정 모델 객체의 구현에 따라 다를 수 있습니다.
- 임베딩할 텍스트 문자열 리스트로 `List[str]` 타입의 매개변수를 **단 하나만** 받고 `List[List[float]]` 타입의 벡터 리스트를 반환하는 `embed_texts()` 메서드를 구현합니다.
- 각각의 동기 버전과 같은 함수 시그니처로 비동기 `a_embed_text()`와 `a_embed_texts()` 메서드를 구현합니다. 비동기 메서드이므로 `async/await`를 사용하는 것을 잊지 마세요.

!!! note "Note"
    임베딩 모델의 비동기 버전이 없다면 동기 구현을 재사용하기만 하면 됩니다.

    ```python
    class CustomEmbeddingModel(DeepEvalBaseEmbeddingModel):
        ...
        async def a_embed_text(self, text: str) -> List[float]:
            return self.embed_text(text)
    ```

마지막으로, 합성 함수를 호출할 때 [`ContextConstructionConfig`](../docs/synthesizer-generate-from-docs.md#customize-context-construction)의 `embedder` 매개변수를 통해 사용자 지정 임베딩 모델을 제공하세요.

```python
from deepeval.synthesizer import Synthesizer
from deepeval.synthesizer.config import ContextConstructionConfig
...

synthesizer = Synthesizer()
synthesizer.generate_goldens_from_docs(
    context_construction_config=ContextConstructionConfig(
        embedder=CustomEmbeddingModel()
    )
)
```

!!! tip "Tip"
    사용자 지정 모델을 사용하다가 **유효하지 않은 JSON 오류** 가 발생한다면, 평가에 사용자 지정 LLM을 사용하는 방법에 대한 [이 안내서](guides-using-custom-llms.md)를 참고하세요. 합성 데이터 생성도 사용자 지정 모델에 대한 pydantic 제한을 지원합니다.
