<!-- 원문: https://docs.ragas.io/en/stable/howtos/applications/_cost/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 평가와 테스트셋 생성의 비용과 사용량을 추정하는 방법

평가와 테스트셋 생성에 LLM을 사용할 때 비용은 중요한 요소입니다. Ragas는 이를 돕는 몇 가지 도구를 제공합니다.

## `TokenUsageParser` 구현하기

기본적으로 Ragas는 `evaluate()`의 토큰 사용량을 계산하지 않습니다. langchain의 LLM이 토큰 사용량 정보를 항상 균일한 방식으로 반환하지는 않기 때문입니다. 따라서 사용량 데이터를 얻으려면 `TokenUsageParser`를 구현해야 합니다.

`TokenUsageParser`는 langchain 모델의 `generate_prompt()` 함수에서 나온 `LLMResult` 또는 `ChatResult`를 파싱해 Ragas가 기대하는 `TokenUsage`를 출력하는 함수입니다.

예를 들어 다음은 저희가 정의한 파서를 사용해 OpenAI를 파싱하는 파서입니다.


```python
from langchain_openai.chat_models import ChatOpenAI
from langchain_core.prompt_values import StringPromptValue

gpt4o = ChatOpenAI(model="gpt-4o")
p = StringPromptValue(text="hai there")
llm_result = gpt4o.generate_prompt([p])

# lets import a parser for OpenAI
from ragas.cost import get_token_usage_for_openai

get_token_usage_for_openai(llm_result)
```
출력
```
TokenUsage(input_tokens=9, output_tokens=9, model='')
```


직접 정의하거나, 이미 정의된 파서가 있으면 임포트할 수 있습니다. LLM 공급자용 파서를 제안하거나 직접 만든 파서로 기여하고 싶다면 이 [이슈](https://github.com/vibrantlabsai/ragas/issues/1151)를 확인하세요 🙂.

## 평가의 토큰 사용량

`get_token_usage_for_openai` 파서를 사용해 평가의 토큰 사용량을 계산해 보겠습니다.


```python
from ragas import EvaluationDataset
from datasets import load_dataset

dataset = load_dataset("vibrantlabsai/amnesty_qa", "english_v3")

eval_dataset = EvaluationDataset.from_hf_dataset(dataset["eval"])
```
출력
```
Repo card metadata block was not found. Setting CardData to empty.
```

파서를 `evaluate()` 함수에 전달하면 비용이 계산되어 `Result` 객체로 반환됩니다.


```python
from ragas import evaluate
from ragas.metrics import LLMContextRecall

from ragas.cost import get_token_usage_for_openai

result = evaluate(
    eval_dataset,
    metrics=[LLMContextRecall()],
    llm=gpt4o,
    token_usage_parser=get_token_usage_for_openai,
)
```
출력
```
Evaluating:   0%|          | 0/20 [00:00<?, ?it/s]
```


```python
result.total_tokens()
```
출력
```
TokenUsage(input_tokens=25097, output_tokens=3757, model='')
```


토큰당 비용을 `Result.total_cost()` 함수에 전달해 각 실행의 비용을 계산할 수 있습니다.

이 경우 GPT-4o의 비용은 입력 토큰 100만 개에 $5, 출력 토큰 100만 개에 $15입니다.


```python
result.total_cost(cost_per_input_token=5 / 1e6, cost_per_output_token=15 / 1e6)
```

출력
```
1.1692900000000002
```


## 테스트셋 생성의 토큰 사용량

테스트셋 생성에도 같은 파서를 사용할 수 있지만, `generate()` 함수에 `token_usage_parser`를 전달해야 합니다. 현재는 생성 과정의 비용만 계산하고 변환의 비용은 계산하지 않습니다.

예를 들어 기존 KnowledgeGraph를 불러와 테스트셋을 생성해 보겠습니다. 테스트셋을 생성하는 방법을 더 알고 싶다면 [테스트셋 생성](../../getstarted/rag_testset_generation.md#a-deeper-look)을 확인하세요.


```python
from ragas.testset.graph import KnowledgeGraph

# loading an existing KnowledgeGraph
# make sure to change the path to the location of the KnowledgeGraph file
kg = KnowledgeGraph.load("../../../experiments/scratchpad_kg.json")
kg
```

출력
```
KnowledgeGraph(nodes: 47, relationships: 109)


### Choose your LLM

=== "OpenAI"
    Install the langchain-openai package

    ```bash
    pip install langchain-openai
    ```

    그런 다음 OpenAI 키가 환경에 준비되어 있고 사용할 수 있는지 확인합니다.

    ```python
    import os

```text
os.environ["OPENAI_API_KEY"] = "your-openai-key"
```

ragas에서 사용할 수 있도록 LLM을 `LangchainLLMWrapper`로 감쌉니다.

```python
from ragas.llms import LangchainLLMWrapper
from langchain_openai import ChatOpenAI
from ragas.embeddings import OpenAIEmbeddings
import openai

generator_llm = LangchainLLMWrapper(ChatOpenAI(model="gpt-4o"))
openai_client = openai.OpenAI()
generator_embeddings = OpenAIEmbeddings(client=openai_client)
```

```


=== "AWS"
    Install the langchain-aws package

    ```bash
    pip install langchain-aws
    ```

    그런 다음 AWS 자격 증명과 구성을 설정해야 합니다.

    ```python
    config = {
        "credentials_profile_name": "your-profile-name",  # E.g "default"
        "region_name": "your-region-name",  # E.g. "us-east-1"
        "llm": "your-llm-model-id",  # E.g "anthropic.claude-3-5-sonnet-20241022-v2:0"
        "embeddings": "your-embedding-model-id",  # E.g "amazon.titan-embed-text-v2:0"
        "temperature": 0.4,
    }
    ```

    LLM을 정의하고, ragas에서 사용할 수 있도록 `LangchainLLMWrapper`로 감쌉니다.

    ```python
    from langchain_aws import ChatBedrockConverse
    from langchain_aws import BedrockEmbeddings
    from ragas.llms import LangchainLLMWrapper
    from ragas.embeddings import LangchainEmbeddingsWrapper

    generator_llm = LangchainLLMWrapper(
        ChatBedrockConverse(
            credentials_profile_name=config["credentials_profile_name"],
            region_name=config["region_name"],
            base_url=f"https://bedrock-runtime.{config['region_name']}.amazonaws.com",
            model=config["llm"],
            temperature=config["temperature"],
        )
    )
    generator_embeddings = LangchainEmbeddingsWrapper(
        BedrockEmbeddings(
            credentials_profile_name=config["credentials_profile_name"],
            region_name=config["region_name"],
            model_id=config["embeddings"],
        )
    )
    ```

    다른 AWS 서비스를 사용하는 방법에 대한 자세한 내용은 [langchain-aws](https://python.langchain.com/docs/integrations/providers/aws/) 문서를 참고하세요.

=== "Google Cloud"
    Google은 자사 모델에 접근하는 두 가지 방법, 즉 Google AI와 Google Cloud Vertex AI를 제공합니다. Google AI는 Google 계정과 API 키만 있으면 되지만, Vertex AI는 엔터프라이즈 기능이 있는 Google Cloud 계정이 필요합니다.

    먼저 필요한 패키지를 설치합니다.

    ```bash
    pip install langchain-google-genai langchain-google-vertexai
    ```

    그런 다음 선택한 API에 따라 자격 증명을 설정합니다.

    Google AI의 경우:

    ```python
    import os

    os.environ["GOOGLE_API_KEY"] = "your-google-ai-key"  # From https://ai.google.dev/
    ```

    Vertex AI의 경우:

    ```python
    # Ensure you have credentials configured (gcloud, workload identity, etc.)
    # Or set service account JSON path:
    os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = "path/to/service-account.json"
    ```

    구성을 정의합니다.

    ```python
    config = {
        "model": "gemini-1.5-pro",  # or other model IDs
        "temperature": 0.4,
        "max_tokens": None,
        "top_p": 0.8,
        # For Vertex AI only:
        "project": "your-project-id",  # Required for Vertex AI
        "location": "us-central1",  # Required for Vertex AI
    }
    ```

    LLM을 초기화하고 ragas에서 사용할 수 있도록 감쌉니다.

    ```python
    from ragas.llms import LangchainLLMWrapper
    from ragas.embeddings import LangchainEmbeddingsWrapper

    # Choose the appropriate import based on your API:
    from langchain_google_genai import ChatGoogleGenerativeAI
    from langchain_google_vertexai import ChatVertexAI

    # Initialize with Google AI Studio
    generator_llm = LangchainLLMWrapper(
        ChatGoogleGenerativeAI(
            model=config["model"],
            temperature=config["temperature"],
            max_tokens=config["max_tokens"],
            top_p=config["top_p"],
        )
    )

    # Or initialize with Vertex AI
    generator_llm = LangchainLLMWrapper(
        ChatVertexAI(
            model=config["model"],
            temperature=config["temperature"],
            max_tokens=config["max_tokens"],
            top_p=config["top_p"],
            project=config["project"],
            location=config["location"],
        )
    )
    ```


    선택적으로 안전 설정을 구성할 수 있습니다.

    ```python
    from langchain_google_genai import HarmCategory, HarmBlockThreshold

    safety_settings = {
        HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
        # Add other safety settings as needed
    }

    # Apply to your LLM initialization
    generator_llm = LangchainLLMWrapper(
        ChatGoogleGenerativeAI(
            model=config["model"],
            temperature=config["temperature"],
            safety_settings=safety_settings,
        )
    )
    ```

    임베딩을 초기화하고 ragas에서 사용할 수 있도록 감쌉니다.

    ```python
    # Google AI Studio Embeddings
    from langchain_google_genai import GoogleGenerativeAIEmbeddings

    generator_embeddings = LangchainEmbeddingsWrapper(
        GoogleGenerativeAIEmbeddings(
            model="models/embedding-001",  # Google's text embedding model
            task_type="retrieval_document",  # Optional: specify the task type
        )
    )
    ```

    ```python
    # Vertex AI Embeddings
    from langchain_google_vertexai import VertexAIEmbeddings

    generator_embeddings = LangchainEmbeddingsWrapper(
        VertexAIEmbeddings(
            model_name="textembedding-gecko@001",  # or other available model
            project=config["project"],  # Your GCP project ID
            location=config["location"],  # Your GCP location
        )
    )
    ```

    사용 가능한 모델, 기능, 구성에 대한 자세한 내용은 다음을 참고하세요: [Google AI 문서](https://ai.google.dev/docs)
    - [Vertex AI 문서](https://cloud.google.com/vertex-ai/docs)
    - [LangChain Google AI 통합](https://python.langchain.com/docs/integrations/chat/google_generative_ai)
    - [LangChain Vertex AI 통합](https://python.langchain.com/docs/integrations/chat/google_vertex_ai)


=== "Azure"
    langchain-openai 패키지를 설치합니다.

    ```bash
    pip install langchain-openai
    ```

    Azure OpenAI 키가 환경에 준비되어 있고 사용할 수 있는지 확인합니다.

    ```python
    import os

    os.environ["AZURE_OPENAI_API_KEY"] = "your-azure-openai-key"

    # other configuration
    azure_config = {
        "base_url": "",  # your endpoint
        "model_deployment": "",  # your model deployment name
        "model_name": "",  # your model name
        "embedding_deployment": "",  # your embedding deployment name
        "embedding_name": "",  # your embedding name
    }
    ```

    LLM을 정의하고, ragas에서 사용할 수 있도록 `LangchainLLMWrapper`로 감쌉니다.

    ```python
    from langchain_openai import AzureChatOpenAI
    from langchain_openai import AzureOpenAIEmbeddings
    from ragas.llms import LangchainLLMWrapper
    from ragas.embeddings import LangchainEmbeddingsWrapper

    generator_llm = LangchainLLMWrapper(
        AzureChatOpenAI(
            openai_api_version="2023-05-15",
            azure_endpoint=azure_configs["base_url"],
            azure_deployment=azure_configs["model_deployment"],
            model=azure_configs["model_name"],
            validate_base_url=False,
        )
    )

    # init the embeddings for answer_relevancy, answer_correctness and answer_similarity
    generator_embeddings = LangchainEmbeddingsWrapper(
        AzureOpenAIEmbeddings(
            openai_api_version="2023-05-15",
            azure_endpoint=azure_configs["base_url"],
            azure_deployment=azure_configs["embedding_deployment"],
            model=azure_configs["embedding_name"],
        )
    )
    ```

    다른 Azure 서비스를 사용하는 방법에 대한 자세한 내용은 [langchain-azure](https://python.langchain.com/docs/integrations/chat/azure_chat_openai/) 문서를 참고하세요.

=== "기타"
    다른 LLM 공급자를 사용하면서 LangChain으로 상호 작용한다면, ragas에서 사용할 수 있도록 LLM을 `LangchainLLMWrapper`로 감쌀 수 있습니다.

    ```python
    from ragas.llms import LangchainLLMWrapper

    generator_llm = LangchainLLMWrapper(your_llm_instance)
    ```

    더 자세한 안내는 [모델 사용자 지정 안내서](../customizations/customize_models.md)를 확인하세요.

    LlamaIndex를 사용한다면 `LlamaIndexLLMWrapper`로 LLM을 감싸 ragas에서 사용할 수 있습니다.

    ```python
    from ragas.llms import LlamaIndexLLMWrapper

    generator_llm = LlamaIndexLLMWrapper(your_llm_instance)
    ```

    LlamaIndex를 사용하는 방법에 대한 자세한 내용은 [LlamaIndex 통합 안내서](../integrations/_llamaindex.md)를 참고하세요.

    그래도 선호하는 LLM 공급자로 Ragas를 사용할 수 없다면 이 [이슈](https://github.com/vibrantlabsai/ragas/issues/1617)에 댓글을 남겨 알려 주세요. 지원을 추가하겠습니다 🙂.


```python
from ragas.testset import TestsetGenerator
from ragas.llms import llm_factory

tg = TestsetGenerator(llm=llm_factory(), knowledge_graph=kg)
# generating a testset
testset = tg.generate(testset_size=10, token_usage_parser=get_token_usage_for_openai)
```


```python
# total cost for the generation process
testset.total_cost(cost_per_input_token=5 / 1e6, cost_per_output_token=15 / 1e6)
```

출력
```
0.20967000000000002
```
