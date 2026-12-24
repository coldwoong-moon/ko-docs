<!-- 원문: https://arize.com/docs/phoenix/datasets-and-experiments/how-to-datasets/creating-datasets | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋 만들기

## CSV로 만들기

데이터셋을 직접 만들 때(예를 들어 가상의 질문과 답변을 모을 때) 가장 쉬운 방법은 스프레드시트로 시작하는 것입니다. 정보를 모은 뒤 UI에서 데이터의 CSV를 Phoenix 플랫폼에 업로드하면 됩니다. [아래에 나온 대로](#from-pandas) Pandas를 사용해 표 형식 데이터를 프로그램으로 업로드할 수도 있습니다.

## Pandas로 만들기

=== "Python"

    ```python
    import pandas as pd
    import phoenix as px
    from phoenix.client import Client

    queries = [
        "What are the 9 planets in the solar system?",
        "How many generations of fundamental particles have we observed?",
        "Is Aluminum a superconductor?",
    ]
    responses = [
        "There are 8 planets in the solar system.",
        "We have observed 3 generations of fundamental particles.",
        "Yes, Aluminum becomes a superconductor at 1.2 degrees Kelvin.",
    ]

    dataset_df = pd.DataFrame(data={"query": queries, "responses": responses})

    px.launch_app()
    px_client = Client()
    dataset = px_client.datasets.create_dataset(
        dataframe=dataset_df,
        name="physics-questions",
        input_keys=["query"],
        output_keys=["responses"],
    )
    ```

## 객체로 만들기

CSV와 DataFrame은 키에 대한 제약이 너무 클 수 있으므로, 일반 객체로 데이터셋을 업로드하고 싶을 때가 있습니다.

=== "Python"

    ```python

    px_client = Client()
    ds = px_client.datasets.create_dataset(
        name="my-synthetic-dataset",
        inputs=[{ "question": "hello" }, { "question": "good morning" }],
        outputs=[{ "answer": "hi" }, { "answer": "good morning" }],
    );
    ```

## 합성 데이터

가장 빠르게 시작하는 방법 중 하나는 LLM으로 합성 쿼리를 생성하는 것입니다.

=== "Python"

    합성 데이터 생성의 한 사용 사례는 RAG 파이프라인을 테스트할 때입니다. LLM을 활용해 지식 베이스에 대한 가상의 질문을 합성할 수 있습니다.

    아래 예제에서는 효율적인 일괄 생성을 위해 Phoenix에 내장된 `LLM`과 `AsyncExecutor`를 사용하지만, 원하는 어떤 합성 데이터셋 생성 도구든 활용할 수 있습니다.

    !!! info

        이 예제를 실행하기 전에 `OPENAI_API_KEY` 환경 변수를 설정했는지 확인하세요.

    다음 문서가 담긴 지식 베이스가 있다고 가정해 보겠습니다.

    ```python
    import pandas as pd

    document_chunks = [
    "Paul Graham is a VC",
    "Paul Graham loves lisp",
    "Paul founded YC",
    ]
    document_chunks_df = pd.DataFrame({"text": document_chunks})
    ```

    ```python
    generate_questions_template = (
        "Context information is below.\n\n"
        "---------------------\n"
        "{text}\n"
        "---------------------\n\n"
        "Given the context information and not prior knowledge.\n"
        "generate only questions based on the below query.\n\n"
        "You are a Teacher/ Professor. Your task is to setup "
        "one question for an upcoming "
        "quiz/examination. The questions should be diverse in nature "
        "across the document. Restrict the questions to the "
        "context information provided.\n\n"
        "Output the questions in JSON format with the key question"
    )
    ```

    합성 데이터를 만든 뒤에는 나중에 재사용할 수 있도록 Phoenix에 업로드할 수 있습니다.

    ```python
    import json

    from phoenix.evals import LLM
    from phoenix.evals.executors import AsyncExecutor
    from phoenix.evals.utils import default_tqdm_progress_bar_formatter

    llm = LLM(provider="openai", model="gpt-4o")

    async def generate_questions(row):
        prompt = generate_questions_template.format(**row)
        response = await llm.async_generate_text(prompt=prompt)
        try:
            return json.loads(response)
        except json.JSONDecodeError as e:
            return {"__error__": str(e)}

    executor = AsyncExecutor(
        generation_fn=generate_questions,
        concurrency=10,
        tqdm_bar_format=default_tqdm_progress_bar_formatter("Generating questions"),
    )
    results, details = await executor.execute(
        [row.to_dict() for _, row in document_chunks_df.iterrows()]
    )

    questions_df = document_chunks_df.copy()
    questions_df["generated"] = results
    questions_df["output"] = [None] * len(questions_df)
    ```

    합성 질문 모음을 만들었다면 Phoenix 데이터셋에 업로드할 수 있습니다.

    ```python
    from phoenix.client import Client

    # Note that the below code assumes that phoenix is running and accessible
    px_client = Client()
    px_client.datasets.create_dataset(
      dataframe=questions_df,
      name="paul-graham-questions",
        input_keys=["question"],
        output_keys=["output"],
    )
    ```

## 스팬으로 만들기

계측으로 추적되는 애플리케이션이 있다면 Phoenix UI에서 스팬 하나 또는 스팬 그룹을 빠르게 추가할 수 있습니다.

스팬 하나를 추가하려면 트레이스 세부 정보 보기에서 스팬을 열고 **Add to Dataset**을 선택합니다. 데이터셋을 선택하고, 필요하면 예제를 편집한 다음 저장합니다.

![support-agent 프로젝트의 ChatCompletion 스팬에 대한 Add Example to Dataset 대화 상자. 저장하기 전에 편집할 수 있는 스팬 입력 위로 데이터셋 메뉴가 열려 있습니다](../../../../phoenix/img/enix-docs-images_datasets-and-experiments_how-to-datasets_add-span-to-dataset-2026-12.webp)

*특정 스팬을 정답 데이터셋이나 추가 테스트용 예제로 추가합니다*

스팬 테이블의 필터를 사용해 특정 데이터셋에 추가할 스팬을 여러 개 선택할 수도 있습니다.

![span_kind == 'LLM'으로 필터링한 스팬 테이블. 스팬 네 개가 선택되어 있고 Add to Dataset 메뉴에 데이터셋이 나열되어 있습니다](../../../../phoenix/img/nix-docs-images_datasets-and-experiments_how-to-datasets_add-spans-to-dataset-2026-12.webp)

*파인튜닝을 위해 LLM 스팬을 데이터셋에 추가합니다*

## 다음 단계

- [데이터셋 수정하기](updating-datasets.md): 안정적인 ID로 데이터셋의 예제를 변경합니다.
- [UI에서 실험 실행하기](../how-to-experiments/running-experiments-in-the-ui.md): 데이터셋에 대해 프롬프트를 실행합니다.
