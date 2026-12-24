<!-- 원문: https://docs.ragas.io/en/stable/getstarted/rag_testset_generation/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# RAG용 테스트셋 생성

이 간단한 안내서는 직접 준비한 문서를 사용해 RAG 파이프라인 평가용 테스트셋을 생성하는 데 도움을 줍니다.

## 빠른 시작
RAG 파이프라인용 테스트셋을 생성하는 간단한 예제를 차근차근 살펴보겠습니다. 그런 다음 테스트셋 생성 파이프라인의 주요 구성 요소를 알아봅니다.

### 샘플 문서 불러오기

이 튜토리얼에서는 이 [저장소](https://huggingface.co/datasets/vibrantlabsai/Sample_Docs_Markdown)의 샘플 문서를 사용합니다. 자신의 문서로 바꿔도 됩니다.

```bash
git clone https://huggingface.co/datasets/vibrantlabsai/Sample_Docs_Markdown
```

### 문서 불러오기

이제 [langchain_community](https://python.langchain.com/docs/concepts/document_loaders/)의 문서 로더 중 하나인 `DirectoryLoader`를 사용해 샘플 데이터셋에서 문서를 불러옵니다. [llama_index](https://docs.llamaindex.ai/en/stable/understanding/loading/llamahub/)의 로더를 사용해도 됩니다.

```shell
pip install langchain-community
```

```python
from langchain_community.document_loaders import DirectoryLoader

path = "Sample_Docs_Markdown/"
loader = DirectoryLoader(path, glob="**/*.md")
docs = loader.load()
```

### LLM 선택하기

[원하는 LLM](../howtos/customizations/customize_models.md)을 선택해 사용할 수 있습니다
=== "OpenAI"
    langchain-openai 패키지를 설치합니다.

    ```bash
    pip install langchain-openai
    ```

    그런 다음 OpenAI 키가 환경에 준비되어 있고 사용할 수 있는지 확인합니다.

    ```python
    import os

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


=== "AWS"
    langchain-aws 패키지를 설치합니다.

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

    더 자세한 안내는 [모델 사용자 지정 안내서](../howtos/customizations/customize_models.md)를 확인하세요.

    LlamaIndex를 사용한다면 `LlamaIndexLLMWrapper`로 LLM을 감싸 ragas에서 사용할 수 있습니다.

    ```python
    from ragas.llms import LlamaIndexLLMWrapper

    generator_llm = LlamaIndexLLMWrapper(your_llm_instance)
    ```

    LlamaIndex를 사용하는 방법에 대한 자세한 내용은 [LlamaIndex 통합 안내서](../howtos/integrations/_llamaindex.md)를 참고하세요.

    그래도 선호하는 LLM 공급자로 Ragas를 사용할 수 없다면 이 [이슈](https://github.com/vibrantlabsai/ragas/issues/1617)에 댓글을 남겨 알려 주세요. 지원을 추가하겠습니다 🙂.

### 테스트셋 생성하기

이제 불러온 문서와 LLM 설정을 사용해 테스트 생성을 실행합니다. `llama_index`로 문서를 불러왔다면 대신 `generate_with_llama_index_docs` 메서드를 사용하세요.

```python
from ragas.testset import TestsetGenerator

generator = TestsetGenerator(llm=generator_llm, embedding_model=generator_embeddings)
dataset = generator.generate_with_langchain_docs(docs, testset_size=10)
```

### 테스트셋 분석하기

테스트셋을 생성했다면 이를 살펴보고 최종 테스트셋에 포함할 만한 쿼리를 선택하고 싶을 것입니다. 테스트셋을 pandas DataFrame으로 내보내 다양하게 분석할 수 있습니다.

```python
dataset.to_pandas()
```

출력
![testset](../../../ragas/getstarted/testset_output.png.webp)

!!! note
합성 테스트 데이터를 생성하는 일은 혼란스럽고 어려울 수 있지만, 필요하다면 기꺼이 도와드리겠습니다. 저희는 다양한 사용 사례에 맞는 테스트 데이터를 생성하는 파이프라인을 만들어 왔습니다. 도움이 필요하면 [시간](https://bit.ly/3EBYq4J)을 예약해 저희와 이야기하거나 [founders@vibrantlabs.com](mailto:founders@vibrantlabs.com)으로 메일을 보내 주세요.

## 더 깊이 살펴보기

테스트셋을 생성하는 방법을 보았으니, 이제 테스트셋 생성 파이프라인의 주요 구성 요소와 이를 빠르게 사용자 지정하는 방법을 자세히 살펴보겠습니다.

핵심적으로 테스트셋을 생성하기 위해 두 가지 주요 작업을 수행합니다.

1. **KnowledgeGraph 만들기**: 먼저 제공된 문서를 사용해 [KnowledgeGraph](https://docs.ragas.io/en/stable/references/graph/#ragas.testset.graph.KnowledgeGraph)를 만들고, 여러 [변환](https://docs.ragas.io/en/stable/references/transforms/#ragas.testset.transforms.base.BaseGraphTransformation)을 사용해 테스트셋 생성에 쓸 수 있는 추가 정보로 지식 그래프를 보강합니다. 자세한 내용은 [핵심 개념 섹션](../concepts/test_data_generation/rag.md#knowledge-graph-creation)에서 알아보세요.
2. **테스트셋 생성**: [KnowledgeGraph](https://docs.ragas.io/en/stable/references/graph/#ragas.testset.graph.KnowledgeGraph)를 사용해 [시나리오](https://docs.ragas.io/en/stable/references/testset_schema/#ragas.testset.synthesizers.base.BaseScenario)의 집합을 생성합니다. 이 시나리오들은 [테스트셋](https://docs.ragas.io/en/stable/references/generate/#ragas.testset.synthesizers.generate.Testset)을 생성하는 데 사용됩니다. 자세한 내용은 [핵심 개념 섹션](../concepts/test_data_generation/rag.md#scenario-generation)에서 알아보세요.

이제 이 구성 요소들이 함께 동작해 테스트셋을 생성하는 예를 살펴보겠습니다.

### KnowledgeGraph 만들기

먼저 앞에서 불러온 문서를 사용해 [KnowledgeGraph](https://docs.ragas.io/en/stable/references/graph/#ragas.testset.graph.KnowledgeGraph)를 만들어 보겠습니다.

```python
from ragas.testset.graph import KnowledgeGraph

kg = KnowledgeGraph()
```
출력
```
KnowledgeGraph(nodes: 0, relationships: 0)
```

그런 다음 문서를 지식 그래프에 추가합니다.

```python
from ragas.testset.graph import Node, NodeType

for doc in docs:
    kg.nodes.append(
        Node(
            type=NodeType.DOCUMENT,
            properties={
                "page_content": doc.page_content,
                "document_metadata": doc.metadata,
            },
        )
    )
```
출력
```
KnowledgeGraph(nodes: 10, relationships: 0)
```

이제 [변환](https://docs.ragas.io/en/stable/references/transforms/#ragas.testset.transforms.base.BaseGraphTransformation)을 사용해 추가 정보로 지식 그래프를 보강합니다. 여기서는 [default_transforms](https://docs.ragas.io/en/stable/references/transforms/#ragas.testset.transforms.default_transforms)를 사용해 원하는 LLM과 임베딩 모델로 적용할 기본 변환의 집합을 만듭니다.
필요에 따라 변환을 섞어 쓰거나 직접 만들 수도 있습니다.

```python
from ragas.testset.transforms import default_transforms, apply_transforms


# define your LLM and Embedding Model
# here we are using the same LLM and Embedding Model that we used to generate the testset
transformer_llm = generator_llm
embedding_model = generator_embeddings

trans = default_transforms(
    documents=docs, llm=transformer_llm, embedding_model=embedding_model
)
apply_transforms(kg, trans)
```

이제 추가 정보가 담긴 지식 그래프가 생겼습니다. 지식 그래프를 저장할 수도 있습니다.

```python
kg.save("knowledge_graph.json")
loaded_kg = KnowledgeGraph.load("knowledge_graph.json")
loaded_kg
```

출력
```
KnowledgeGraph(nodes: 48, relationships: 605)
```

### 테스트셋 생성

이제 `loaded_kg`를 사용해 [TestsetGenerator](https://docs.ragas.io/en/stable/references/generate/#ragas.testset.synthesizers.generate.TestsetGenerator)를 만듭니다.

```python
from ragas.testset import TestsetGenerator

generator = TestsetGenerator(
    llm=generator_llm, embedding_model=embedding_model, knowledge_graph=loaded_kg
)
```

생성하려는 쿼리의 분포도 정의할 수 있습니다. 여기서는 기본 분포를 사용하겠습니다.

```python
from ragas.testset.synthesizers import default_query_distribution

query_distribution = default_query_distribution(generator_llm)
```

출력
```
[
    (SingleHopSpecificQuerySynthesizer(llm=llm), 0.5),
    (MultiHopAbstractQuerySynthesizer(llm=llm), 0.25),
    (MultiHopSpecificQuerySynthesizer(llm=llm), 0.25),
]
```

이제 테스트셋을 생성할 수 있습니다.

```python
testset = generator.generate(testset_size=10, query_distribution=query_distribution)
testset.to_pandas()
```
출력
![testset](../../../ragas/getstarted/testset_output.png.webp)
