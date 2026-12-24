<!-- 원문: https://deepeval.com/guides/guides-using-custom-llms | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 평가에 사용자 지정 LLM 사용하기

`deepeval`의 모든 지표는 평가에 LLM을 사용하며, 현재 기본값은 OpenAI의 GPT 모델입니다. 하지만 OpenAI의 GPT 모델을 사용하고 싶지 않고 Claude(Anthropic), Gemini(Google), Llama-3(Meta), Mistral 같은 다른 공급자를 선호하는 사용자를 위해, `deepeval`은 누구나 말 그대로 **모든** 사용자 지정 LLM을 평가에 사용할 수 있는 쉬운 방법을 제공합니다.

이 안내서는 `deepeval`에서 평가용 사용자 지정 LLM을 만드는 방법을 보여 주고, 평가에 필요한 유효한 JSON LLM 출력을 강제하는 여러 방법을 다음 예제로 시연합니다.

- Hugging Face `transformers`의 Llama-3 8B
- Hugging Face `transformers`의 Mistral-7B v0.3
- Vertex AI의 Gemini 1.5 Flash
- Anthropic의 Claude-3 Opus

## 사용자 지정 LLM 만들기

다음은 `deepeval`에서 평가에 사용되는 사용자 지정 Llama-3 8B 모델의 간단한 예제입니다.

```python
import transformers
import torch

from transformers import BitsAndBytesConfig
from transformers import AutoModelForCausalLM, AutoTokenizer

from deepeval.models import DeepEvalBaseLLM

class CustomLlama3_8B(DeepEvalBaseLLM):
    def __init__(self):
        quantization_config = BitsAndBytesConfig(
            load_in_4bit=True,
            bnb_4bit_compute_dtype=torch.float16,
            bnb_4bit_quant_type="nf4",
            bnb_4bit_use_double_quant=True,
        )

        model_4bit = AutoModelForCausalLM.from_pretrained(
            "meta-llama/Meta-Llama-3-8B-Instruct",
            device_map="auto",
            quantization_config=quantization_config,
        )
        tokenizer = AutoTokenizer.from_pretrained(
            "meta-llama/Meta-Llama-3-8B-Instruct"
        )

        self.model = model_4bit
        self.tokenizer = tokenizer

    def load_model(self):
        return self.model

    def generate(self, prompt: str) -> str:
        model = self.load_model()

        pipeline = transformers.pipeline(
            "text-generation",
            model=model,
            tokenizer=self.tokenizer,
            use_cache=True,
            device_map="auto",
            max_length=2500,
            do_sample=True,
            top_k=5,
            num_return_sequences=1,
            eos_token_id=self.tokenizer.eos_token_id,
            pad_token_id=self.tokenizer.eos_token_id,
        )

        return pipeline(prompt)[0]["generated_text"]

    async def a_generate(self, prompt: str) -> str:
        return self.generate(prompt)

    def get_model_name(self):
        return "Llama-3 8B"
```

사용자 지정 LLM 평가 모델을 만들 때 따라야 할 규칙은 **6개** 입니다.

1. `DeepEvalBaseLLM`을 상속합니다.
2. 사용자 지정 모델 이름을 나타내는 문자열을 반환하기만 하는 `get_model_name()` 메서드를 구현합니다.
3. 모델 객체를 반환하는 일을 담당하는 `load_model()` 메서드를 구현합니다.
4. 첫 번째 매개변수가 프롬프트 문자열인 `generate()` 메서드를 구현합니다. `deepeval`의 모든 지표와 완전히 호환되도록 추가 매개변수 `schema: BaseModel | None = None`을 받으세요. `schema`가 제공되면 이 메서드는 그 Pydantic 스키마의 인스턴스를 반환해야 합니다(아래의 [사용자 지정 LLM의 JSON 제한](#json-confinement-for-custom-llms) 참고).
5. `schema` 없이 호출되면 `generate()`는 모델의 원시 출력을 문자열로 반환해야 합니다. 이 예제에서는 모델 생성 결과에 접근하기 위해 `pipeline(prompt)[0]["generated_text"]`를 호출했지만, 사용자 지정 모델 객체의 구현에 따라 다를 수 있습니다.
6. `generate()`와 같은 시그니처로 `a_generate()` 메서드를 구현합니다. **이것은 비동기 메서드라는 점에 유의하세요**. 이 예제에서는 동기 `generate()` 메서드를 재사용하기만 하는 `self.generate(prompt)`를 호출했습니다. 하지만 선택 사항이더라도 평가 속도를 높이려면 (가능하면) 비동기 버전을 구현해야 합니다.

!!! caution "Caution"
    `schema` 매개변수를 생략하면 구조화된 출력이 필요한 지표(예: `SummarizationMetric`, `FaithfulnessMetric`)가 원시 문자열에서 필요한 필드를 추출할 수 없어 혼란스러운 `AttributeError`와 함께 실패합니다. 이를 피하려면 아래의 [사용자 지정 LLM의 JSON 제한](#json-confinement-for-custom-llms)에서 보여 주는 대로 스키마를 인식하는 출력을 추가하세요.

그런 다음 `CustomLlama3_8B` 클래스의 인스턴스를 만들고 `generate()`(또는 `a_generate()`) 메서드를 시험해 보세요.

```python
...

custom_llm = CustomLlama3_8B()
print(custom_llm.generate("Write me a joke"))
```

마지막으로, 이를 지표에 제공하여 사용자 지정 LLM으로 평가를 실행하세요.

```python
from deepeval.metrics import AnswerRelevancyMetric
...

metric = AnswerRelevancyMetric(model=custom_llm)
metric.measure(...)
```

**축하합니다 🎉!** 이제 `deepeval`이 제공하는 모든 LLM 평가 지표에서 원하는 사용자 지정 LLM으로 평가할 수 있습니다.

## 추가 예제

### Azure OpenAI 예제

다음은 langchain의 `AzureChatOpenAI` 모듈을 통해 평가용 사용자 지정 Azure OpenAI 모델을 만드는 예제입니다.

```python
from langchain_openai import AzureChatOpenAI
from deepeval.models.base_model import DeepEvalBaseLLM

class AzureOpenAI(DeepEvalBaseLLM):
    def __init__(
        self,
        model
    ):
        self.model = model

    def load_model(self):
        return self.model

    def generate(self, prompt: str) -> str:
        chat_model = self.load_model()
        return chat_model.invoke(prompt).content

    async def a_generate(self, prompt: str) -> str:
        chat_model = self.load_model()
        res = await chat_model.ainvoke(prompt)
        return res.content

    def get_model_name(self):
        return "Custom Azure OpenAI Model"

# Replace these with real values
custom_model = AzureChatOpenAI(
    openai_api_version=api_version,
    azure_deployment=azure_deployment,
    azure_endpoint=azure_endpoint,
    openai_api_key=openai_api_key,
)
azure_openai = AzureOpenAI(model=custom_model)
print(azure_openai.generate("Write me a joke"))
```

사용자 지정 LLM 평가 모델을 만들 때는 **항상** 다음을 지켜야 합니다.

- `DeepEvalBaseLLM`을 상속합니다.
- 사용자 지정 모델 이름을 나타내는 문자열을 반환하기만 하는 `get_model_name()` 메서드를 구현합니다.
- 모델 객체를 반환하는 일을 담당하는 `load_model()` 메서드를 구현합니다.
- 첫 번째 매개변수가 프롬프트 문자열인 `generate()` 메서드를 구현합니다. `deepeval`의 모든 지표와 완전히 호환되도록 추가 매개변수 `schema: BaseModel | None = None`을 받고, `schema`가 제공되면 그 Pydantic 스키마의 인스턴스를 반환하세요(아래의 [사용자 지정 LLM의 JSON 제한](#json-confinement-for-custom-llms) 참고).
- `schema`가 없으면 사용자 지정 LLM의 최종 출력 문자열을 반환합니다. 이 예제에서는 모델 생성 결과에 접근하기 위해 `chat_model.invoke(prompt).content`를 호출했지만, 사용자 지정 모델 객체의 구현에 따라 다를 수 있습니다.
- `generate()`와 같은 시그니처로 `a_generate()` 메서드를 구현합니다. **이것은 비동기 메서드라는 점에 유의하세요**. 이 예제에서는 LangChain의 채팅 모델이 제공하는 비동기 래퍼인 `await chat_model.ainvoke(prompt)`를 호출했습니다.

!!! tip "Tip"
    `a_generate()` 메서드는 지표를 비동기로 실행하거나 평가를 비동기로 실행할 때 `deepeval`이 LLM 출력을 생성하는 데 사용합니다.

    사용자 지정 모델 객체에 비동기 인터페이스가 없다면 `generate()`의 코드를 그대로 재사용하세요(자세한 내용은 `Mistral7B` 예제로 스크롤하세요). 그러나 그렇게 하면 지표에서 `async_mode`를 켰는지와 관계없이 `a_generate()`가 블로킹 과정이 됩니다.

마지막으로 LLM-Eval의 평가에 사용하는 방법은 다음과 같습니다.

```python
from deepeval.metrics import AnswerRelevancyMetric
...

metric = AnswerRelevancyMetric(model=azure_openai)
```

!!! note "Note"
    Azure OpenAI 명령은 모든 LLM-Eval에 전역으로 Azure OpenAI를 사용하도록 `deepeval`을 구성하지만, 사용자 지정 LLM은 지표를 인스턴스화할 때마다 설정해야 합니다. 사용하려는 지표의 `model` 매개변수를 통해 사용자 지정 LLM 인스턴스를 제공하는 것을 잊지 마세요.

### Mistral 7B 예제

다음은 Hugging Face의 `transformers` 라이브러리를 통해 평가용 사용자 지정 [Mistral 7B 모델](https://huggingface.co/docs/transformers/model_doc/mistral)을 만드는 예제입니다.

!!! caution "Caution"
    이 최소한의 `Mistral7B` 구현은 원시 문자열을 반환하고 `schema` 매개변수를 받지 않으므로 구조화된 출력이 필요한 지표(예: `SummarizationMetric`, `FaithfulnessMetric`)에서 실패합니다. 이 지표들과 함께 사용하기 전에 [위의 규칙](#creating-a-custom-llm)에 있는 스키마 계약과, 아래의 [사용자 지정 LLM의 JSON 제한](#json-confinement-for-custom-llms)에 있는 스키마를 인식하는 `CustomMistral7B` 예제를 참고하세요.

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
from deepeval.models.base_model import DeepEvalBaseLLM

class Mistral7B(DeepEvalBaseLLM):
    def __init__(
        self,
        model,
        tokenizer
    ):
        self.model = model
        self.tokenizer = tokenizer

    def load_model(self):
        return self.model

    def generate(self, prompt: str) -> str:
        model = self.load_model()

        device = "cuda" # the device to load the model onto

        model_inputs = self.tokenizer([prompt], return_tensors="pt").to(device)
        model.to(device)

        generated_ids = model.generate(**model_inputs, max_new_tokens=100, do_sample=True)
        return self.tokenizer.batch_decode(generated_ids)[0]

    async def a_generate(self, prompt: str) -> str:
        return self.generate(prompt)

    def get_model_name(self):
        return "Mistral 7B"

model = AutoModelForCausalLM.from_pretrained("mistralai/Mistral-7B-v0.1")
tokenizer = AutoTokenizer.from_pretrained("mistralai/Mistral-7B-v0.1")

mistral_7b = Mistral7B(model=model, tokenizer=tokenizer)
print(mistral_7b.generate("Write me a joke"))
```

이 구현에서는 `generate()` 메서드의 디코딩 단계에 필요하므로 추가 매개변수 `tokenizer`로 `Mistral7B` 모델을 초기화했다는 점에 유의하세요.

!!! info "Info"
    `a_generate()`에서 `generate()`를 재사용하기만 했다는 것을 알 수 있습니다. 안타깝게도 Hugging Face의 `transformers` 라이브러리에는 비동기 인터페이스가 없으며, 그래서 모든 지표 실행이 동기적인 블로킹 과정이 됩니다.

    하지만 대신 생성 과정을 별도의 스레드로 옮겨 볼 수 있습니다.

    ```python
    import asyncio

    class Mistral7B(DeepEvalBaseLLM):
        # ... (existing code) ...

        async def a_generate(self, prompt: str) -> str:
            loop = asyncio.get_running_loop()
            return await loop.run_in_executor(None, self.generate, prompt)
    ```

    이 구현에 특히 주의해야 하는 추가 고려 사항과 이유는 다음과 같습니다.

    - 모델이 GPU 기반이면 별도의 스레드에서 생성을 실행할 때 GPU 자원을 충분히 활용하지 못할 수 있습니다.
    - 스레드를 자주 전환하면 성능에 영향이 있을 수 있습니다.
    - 여러 비동기 생성이 동시에 일어나며 자원을 공유한다면 스레드 안전성을 보장해야 합니다.

마지막으로, 사용자 지정 `Mistral7B` 모델을 평가에 사용하려면 다음과 같이 하세요.

```python
from deepeval.metrics import AnswerRelevancyMetric
...

metric = AnswerRelevancyMetric(model=mistral_7b)
```

!!! tip "Tip"
    지표를 만들 때 `model` 인수를 통해 직접 만든 사용자 지정 평가 모델을 지정해야 합니다.

### Google VertexAI 예제

다음은 langchain의 `ChatVertexAI` 모듈을 통해 평가용 사용자 지정 Google [Gemini](https://cloud.google.com/vertex-ai/generative-ai/docs/learn/model-versioning#stable-version) 모델을 만드는 예제입니다.

```python
from langchain_google_vertexai import (
    ChatVertexAI,
    HarmBlockThreshold,
    HarmCategory
)
from deepeval.models.base_model import DeepEvalBaseLLM

class GoogleVertexAI(DeepEvalBaseLLM):
    """Class to implement Vertex AI for DeepEval"""
    def __init__(self, model):
        self.model = model

    def load_model(self):
        return self.model

    def generate(self, prompt: str) -> str:
        chat_model = self.load_model()
        return chat_model.invoke(prompt).content

    async def a_generate(self, prompt: str) -> str:
        chat_model = self.load_model()
        res = await chat_model.ainvoke(prompt)
        return res.content

    def get_model_name(self):
        return "Vertex AI Model"

# Initialize safety filters for vertex model
# This is important to ensure no evaluation responses are blocked
safety_settings = {
    HarmCategory.HARM_CATEGORY_UNSPECIFIED: HarmBlockThreshold.BLOCK_NONE,
    HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
    HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_NONE,
    HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_NONE,
    HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_NONE,
}

#TODO : Add values for project and location below
custom_model_gemini = ChatVertexAI(
    model_name="gemini-2.5-flash"
    , safety_settings=safety_settings
    , project= "<project-id>"
    , location= "<region>" #example : us-central1
)

# initialize the  wrapper class
vertexai_gemini = GoogleVertexAI(model=custom_model_gemini)
print(vertexai_gemini.generate("Write me a joke"))
```

LLM-Eval의 평가에 사용하려면 다음과 같이 하세요.

```python
from deepeval.metrics import AnswerRelevancyMetric
...

metric = AnswerRelevancyMetric(model=vertexai_gemini)
```

### AWS Bedrock 예제

다음은 `langchain_community.chat_models` 모듈을 통해 평가용 사용자 지정 AWS Bedrock 모델을 만드는 예제입니다.

```python
from langchain_community.chat_models import BedrockChat
from deepeval.models.base_model import DeepEvalBaseLLM

class AWSBedrock(DeepEvalBaseLLM):
    def __init__(
        self,
        model
    ):
        self.model = model

    def load_model(self):
        return self.model

    def generate(self, prompt: str) -> str:
        chat_model = self.load_model()
        return chat_model.invoke(prompt).content

    async def a_generate(self, prompt: str) -> str:
        chat_model = self.load_model()
        res = await chat_model.ainvoke(prompt)
        return res.content

    def get_model_name(self):
        return "Custom Azure OpenAI Model"

# Replace these with real values
custom_model = BedrockChat(
    credentials_profile_name=<your-profile-name>, # e.g. "default"
    region_name=<your-region-name>, # e.g. "us-east-1"
    endpoint_url=<your-bedrock-endpoint>, # e.g. "https://bedrock-runtime.us-east-1.amazonaws.com"
    model_id=<your-model-id>, # e.g. "anthropic.claude-v2"
    model_kwargs={"temperature": 0.4},
)

aws_bedrock = AWSBedrock(model=custom_model)
print(aws_bedrock.generate("Write me a joke"))
```

마지막으로, 새로 만든 `aws_bedrock` 모델을 LLM-Eval에 제공하세요.

```python
from deepeval.metrics import AnswerRelevancyMetric
...

metric = AnswerRelevancyMetric(model=aws_bedrock)
```

## 사용자 지정 LLM의 JSON 제한

!!! tip "Tip"
    오픈 소스 LLM은 `deepeval`이 지원하는 공개 벤치마크에서 유효한 답변을 출력하려면 JSON 및 출력 제한이 필요한 경우가 많으므로, 이 섹션은 [자체 LLM을 벤치마크](../docs/benchmarks-introduction.md)하려는 경우에도 매우 유용합니다.

이전 섹션에서 사용자 지정 LLM을 만드는 방법을 배웠지만, `deepeval`에서 평가에 사용자 지정 LLM을 사용해 본 적이 있다면 다음 오류를 만났을 수 있습니다.

```bash
ValueError: Evaluation LLM outputted an invalid JSON. Please use a better evaluation model.
```

이 오류는 평가에 사용되는 사용자 지정 LLM이 지표 계산 중에 유효한 JSON을 생성하지 못할 때 발생하며, 평가 과정을 완전히 중단시킵니다. 더 작고 성능이 낮은 LLM에서는 `deepeval`의 지표에서 사용하는 방법인 프롬프트 엔지니어링만으로 JSON 출력을 강제하기에 충분하지 않기 때문입니다. 따라서 평가에 OpenAI의 GPT 모델을 사용하지 않는 사용자를 위한 우회 방법을 찾는 것이 매우 중요합니다.

!!! info "Info"
    `deepeval`의 모든 지표는 이유, 판정, 진술 등 나중에 지표 점수를 계산하는 데 사용되는 여러 종류의 LLM 생성 응답 같은 프로퍼티를 추출하기 위해 평가 모델이 유효한 JSON을 생성해야 합니다. 따라서 이 프로퍼티를 추출하는 데 필요한 생성된 JSON이 유효하지 않으면(예: 괄호 누락, 완성되지 않은 문자열 따옴표, 불필요한 끝 쉼표, 일치하지 않는 키) `deepeval`이 지표 계산에 필요한 정보를 사용할 수 없습니다. 다음은 `mistralai/Mistral-7B-Instruct-v0.3` 같은 오픈 소스 모델이 출력할 수 있는 유효하지 않은 JSON의 예입니다.

    ```bash
    {
        "reaso: "The actual output does directly not address the input",
    }
    ```

### `generate()`와 `a_generate()` 메서드 시그니처 다시 작성하기

이전 섹션에서 `generate()`와 `a_generate()` 메서드가 `str` 타입의 인수를 *하나* 받아 그에 해당하는, LLM이 생성한 `str`을 반환해야 한다는 것을 보았습니다. 사용자 지정 LLM이 생성하는 JSON 출력을 강제하려면, 첫 단계로 `generate()`와 `a_generate()` 메서드가 **`BaseModel` 타입의 추가 인수를 받고 `str` 대신 `BaseModel`을 출력하도록** 다시 작성해야 합니다.

!!! note "Note"
    `BaseModel` 타입은 Python에서 매우 널리 쓰이는 타이핑 라이브러리인 `pydantic` 라이브러리가 제공하는 타입입니다.

    ```python
    from pydantic import BaseModel
    ```

`CustomLlama3_8B` 예제를 이어 가면, 새로운 `generate()`와 `a_generate()` 메서드의 시그니처는 다음과 같아야 합니다.

```python
from pydantic import BaseModel

class CustomLlama3_8B(DeepEvalBaseLLM):
    ...

    def generate(self, prompt: str, schema: BaseModel) -> BaseModel:
        pass

    async def a_generate(self, prompt: str, schema: BaseModel) -> BaseModel:
        return self.generate(prompt, schema)
```

**메서드 시그니처를 바꾸는 것이 JSON 출력을 강제하는 데 어떻게 도움이 되는지** 궁금할 수 있습니다.

도움이 되는 이유는, `deepeval`의 지표에서 `generate()` 및/또는 `a_generate()` 메서드에 `schema: BaseModel` 인수가 정의되어 있으면 `deepeval`이 JSON 출력을 강제하는 데 활용할 수 있는 Pydantic 스키마를 생성 메서드에 주입하기 때문입니다. 어떻게 하는지 살펴보겠습니다.

### `generate()`와 `a_generate()` 메서드 다시 구현하기

새 메서드 시그니처를 사용하면 이제 `deepeval`이 사용자 지정 LLM에 필요한 Pydantic 스키마를 자동으로 주입하며, 이를 활용해 각 LLM 생성에서 JSON 출력을 강제할 수 있습니다.

Pydantic 스키마를 활용해 LLM이 유효한 JSON을 생성하도록 제한하는 방법은 많습니다. `CustomLlama3_8B` 예제를 이어서, `lm-format-enforcer` 라이브러리를 사용해 제공된 Pydantic 스키마로 JSON 출력을 제한하겠습니다.

```bash
pip install lm-format-enforcer
```

```python
import json
import transformers

from pydantic import BaseModel
from lmformatenforcer import JsonSchemaParser
from lmformatenforcer.integrations.transformers import (
    build_transformers_prefix_allowed_tokens_fn,
)

from deepeval.models import DeepEvalBaseLLM

class CustomLlama3_8B(DeepEvalBaseLLM):
    ...

    def generate(self, prompt: str, schema: BaseModel) -> BaseModel:
        # Same as the previous example above
        model = self.load_model()
        pipeline = transformers.pipeline(
            "text-generation",
            model=model,
            tokenizer=self.tokenizer,
            use_cache=True,
            device_map="auto",
            max_length=2500,
            do_sample=True,
            top_k=5,
            num_return_sequences=1,
            eos_token_id=self.tokenizer.eos_token_id,
            pad_token_id=self.tokenizer.eos_token_id,
        )

        # Create parser required for JSON confinement using lmformatenforcer
        parser = JsonSchemaParser(schema.model_json_schema())
        prefix_function = build_transformers_prefix_allowed_tokens_fn(
            pipeline.tokenizer, parser
        )

        # Output and load valid JSON
        output_dict = pipeline(prompt, prefix_allowed_tokens_fn=prefix_function)
        output = output_dict[0]["generated_text"][len(prompt) :]
        json_result = json.loads(output)

        # Return valid JSON object according to the schema DeepEval supplied
        return schema(**json_result)

    async def a_generate(self, prompt: str, schema: BaseModel) -> BaseModel:
        return self.generate(prompt, schema)

```

!!! tip "Tip"
    단순하게 유지하려고 `a_generate()` 메서드에서 `self.generate(prompt, schema)`를 호출하고 있지만, 평가를 빠르게 유지하려면 사용자 지정 LLM 구현의 비동기 버전을 만들고 `generate()` 메서드에서와 같은 방식으로 JSON 출력을 강제하는 것을 목표로 하세요.

이제 새로운 `generate()`와 `a_generate()` 메서드로 지표를 실행해 보세요.

```python
from deepeval.metrics import AnswerRelevancyMetric
...

custom_llm = CustomLlama3_8B()
metric = AnswerRelevancyMetric(model=custom_llm)
metric.measure(...)
```

**축하합니다 🎉!** 이제 `deepeval`이 제공하는 모든 LLM 평가 지표에서 원하는 사용자 지정 LLM으로 JSON 오류 없이(바라건대) 평가할 수 있습니다.

다음 섹션에서는 다양한 LLM 인터페이스를 다루는 두 가지 JSON 제한 라이브러리를 살펴보겠습니다.

## JSON 제한 라이브러리

사용 중인 사용자 지정 LLM에 따라 알아 두어야 할 JSON 제한 라이브러리가 두 가지 있습니다.

1. `lm-format-enforcer`: **LM-Format-Enforcer** 는 언어 모델의 출력 형식을 표준화하도록 설계된 다재다능한 라이브러리입니다. `transformers`, `langchain`, `llamaindex`, llama.cpp, vLLM, Haystack, NVIDIA, TensorRT-LLM, ExLlamaV2 같은 널리 쓰이는 프레임워크를 포함한 다양한 플랫폼의 Python 기반 언어 모델을 지원합니다. 패키지에 대한 포괄적인 세부 정보와 고급 사용 지침은 [LM-format-enforcer github 페이지를 방문하세요](https://github.com/noamgat/lm-format-enforcer). LM-Format-Enforcer는 **문자 수준 파서** 와 **토크나이저 접두사 트리** 를 결합합니다. 출력 형식을 엄격하게 강제하는 다른 라이브러리와 달리, 이 방법은 LLM이 출력 형식 제약을 충족하는 토큰을 순차적으로 생성할 수 있게 하여 출력의 품질을 높입니다.

2. `instructor`: **Instructor** 는 Pydantic을 기반으로 만들어진 사용하기 쉬운 python 라이브러리입니다. LLM 클라이언트를 Instructor 메서드로 감싸 LLM의 출력을 간단하게 제한할 수 있습니다. GPT-3.5, GPT-4, GPT-4-Vision과 Mistral/Mixtral, Anyscale, Ollama, llama-cpp-python 같은 오픈 소스 모델을 포함한 LLM에서 JSON 같은 구조화된 데이터를 추출하는 과정을 단순하게 만듭니다. 고급 사용법이나 여기에서 다루지 않은 다른 모델과의 통합에 대한 자세한 내용은 [문서를 참고하세요](https://github.com/jxnl/instructor).

!!! note "Note"
    시중에 있는 어떤 JSON 제한 라이브러리든 사용할 수 있으며, 여기에서는 이 안내서를 만들면서 유용하다고 느낀 두 가지를 제안할 뿐입니다.

마지막 섹션에서는 JSON 제한에 `lm-format-enforcer`나 `instructor`를 사용하는 사용자 지정 LLM의 널리 쓰이는 종단 간 예제를 몇 가지 보여 드리겠습니다.

## 추가 예제

### `transformers`를 통한 `Mistral-7B-Instruct-v0.3`

먼저 `lm-format-enforcer` 패키지를 설치하세요.

```bash
pip install lm-format-enforcer
```

다음은 `transformers`를 통해 구현한, JSON이 제한된 사용자 지정 Mistral 7B 모델의 전체 예제입니다.

```python
import json
import transformers

from pydantic import BaseModel
import torch

from lmformatenforcer import JsonSchemaParser
from lmformatenforcer.integrations.transformers import (
    build_transformers_prefix_allowed_tokens_fn,
)
from transformers import BitsAndBytesConfig
from transformers import AutoModelForCausalLM, AutoTokenizer

from deepeval.models import DeepEvalBaseLLM

class CustomMistral7B(DeepEvalBaseLLM):
    def __init__(self):
        quantization_config = BitsAndBytesConfig(
            load_in_4bit=True,
            bnb_4bit_compute_dtype=torch.float16,
            bnb_4bit_quant_type="nf4",
            bnb_4bit_use_double_quant=True,
        )

        model_4bit = AutoModelForCausalLM.from_pretrained(
            "mistralai/Mistral-7B-Instruct-v0.3",
            device_map="auto",
            quantization_config=quantization_config,
        )
        tokenizer = AutoTokenizer.from_pretrained(
            "mistralai/Mistral-7B-Instruct-v0.3"
        )

        self.model = model_4bit
        self.tokenizer = tokenizer

    def load_model(self):
        return self.model

    def generate(self, prompt: str, schema: BaseModel) -> BaseModel:
        model = self.load_model()
        pipeline = transformers.pipeline(
            "text-generation",
            model=model,
            tokenizer=self.tokenizer,
            use_cache=True,
            device_map="auto",
            max_length=2500,
            do_sample=True,
            top_k=5,
            num_return_sequences=1,
            eos_token_id=self.tokenizer.eos_token_id,
            pad_token_id=self.tokenizer.eos_token_id,
        )

        # Create parser required for JSON confinement using lmformatenforcer
        parser = JsonSchemaParser(schema.model_json_schema())
        prefix_function = build_transformers_prefix_allowed_tokens_fn(
            pipeline.tokenizer, parser
        )

        # Output and load valid JSON
        output_dict = pipeline(prompt, prefix_allowed_tokens_fn=prefix_function)
        output = output_dict[0]["generated_text"][len(prompt) :]
        json_result = json.loads(output)

        # Return valid JSON object according to the schema DeepEval supplied
        return schema(**json_result)

    async def a_generate(self, prompt: str, schema: BaseModel) -> BaseModel:
        return self.generate(prompt, schema)

    def get_model_name(self):
        return "Mistral-7B v0.3"
```

!!! note "Note"
    `CustomLlama3_8B` 예제와 마찬가지로 다음을 할 수 있습니다.

    - 컴퓨팅 자원이 제한적이면 `quantization_config` 매개변수 전달하기
    - JSON 제한에 `lm-format-enforcer` 라이브러리 사용하기

    `CustomMistral7B` 모델도 HF `transformers`를 통해 구현되었기 때문입니다.

### Vertex AI를 통한 `gemini-2.5-flash`

먼저 pip로 `instructor` 패키지를 설치하세요.

```bash
pip install instructor
```

```python
from pydantic import BaseModel
import google.generativeai as genai
import instructor

from deepeval.models import DeepEvalBaseLLM

class CustomGeminiFlash(DeepEvalBaseLLM):
    def __init__(self):
        self.model = genai.GenerativeModel(model_name="models/gemini-2.5-flash")

    def load_model(self):
        return self.model

    def generate(self, prompt: str, schema: BaseModel) -> BaseModel:
        client = self.load_model()
        instructor_client = instructor.from_gemini(
            client=client,
            mode=instructor.Mode.GEMINI_JSON,
        )
        resp = instructor_client.messages.create(
            messages=[
                {
                    "role": "user",
                    "content": prompt,
                }
            ],
            response_model=schema,
        )
        return resp

    async def a_generate(self, prompt: str, schema: BaseModel) -> BaseModel:
        return self.generate(prompt, schema)

    def get_model_name(self):
        return "Gemini 1.5 Flash"
```

!!! info "Info"
    `instructor` 클라이언트를 사용하면 Pydantic `BaseModel` 스키마를 받는 `response_model` 매개변수를 정의하여 구조화된 응답을 자동으로 만들 수 있습니다.

### Anthropic을 통한 `claude-3-opus`

먼저 pip로 `instructor` 패키지를 설치하세요.

```bash
pip install instructor
```

```python
from pydantic import BaseModel
from anthropic import Anthropic

from deepeval.models import DeepEvalBaseLLM

class CustomClaudeOpus(DeepEvalBaseLLM):
    def __init__(self):
        self.model = Anthropic()

    def load_model(self):
        return self.model

    def generate(self, prompt: str, schema: BaseModel) -> BaseModel:
        client = self.load_model()
        instructor_client = instructor.from_anthropic(client)
        resp = instructor_client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=1024,
            messages=[
                {
                    "role": "user",
                    "content": prompt,
                }
            ],
            response_model=schema,
        )
        return resp

    async def a_generate(self, prompt: str, schema: BaseModel) -> BaseModel:
        return self.generate(prompt, schema)

    def get_model_name(self):
        return "Claude-3 Opus"
```

### 기타

추가 구현에 대해서는 [DeepEval Discord 서버](https://discord.com/invite/a3K9c8GRGt)에 와서 질문해 주세요. 언제든 환영합니다.
