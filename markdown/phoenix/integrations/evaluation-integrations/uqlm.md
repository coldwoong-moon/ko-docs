<!-- 원문: https://arize.com/docs/phoenix/integrations/evaluation-integrations/uqlm | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# UQLM 신뢰도와 환각 위험

UQLM의 블랙박스 및 화이트박스 불확실성 신호로 Phoenix 실험에서 얻은 LLM 응답의 신뢰도에 점수를 매깁니다.

| 언어 | Phoenix의 결과 | 라이브러리 |
| --- | --- | --- |
| Python | 실험 트레이스 | [uqlm](https://pypi.org/project/uqlm/) |

신뢰할 수 있고 정확한 LLM 응답을 보장하는 일은 프로덕션 AI의 핵심 과제입니다. 위험이 큰 분야에서는 환각의 대가가 클 수 있으며, 팀에는 불확실성을 정량화하고 위험한 답변을 분류할 수 있는, 모델에 구애받지 않는 방법이 필요합니다.

CVS Health가 개발한 [UQLM](https://github.com/cvs-health/uqlm)(Uncertainty Quantification for Language Models)은 최신 연구에 기반한 SOTA 블랙박스 신호(샘플링한 답변 간의 일관성)와 화이트박스 신호(토큰 수준 로그 확률)를 사용해 LLM 응답의 신뢰성을 추정합니다. 생성 시점에 응답 수준의 신뢰도 점수를 [0,1] 범위로 계산하므로 모호하거나, 모순되거나, 신뢰할 수 없는 출력에 플래그를 지정하는 데 도움이 됩니다.

UQLM을 Phoenix와 함께 사용해 품질이 낮은 LLM 응답을 체계적으로 찾고 개선하세요. 자동화된 불확실성 점수 매기기에 UQLM을, 추적에 Phoenix를 활용하면 더 견고하고 신뢰할 수 있는 AI 애플리케이션을 만들 수 있습니다.

워크플로는 세 부분으로 구성됩니다.

- UQLM(BlackBox 및 WhiteBox)으로 LLM 응답의 신뢰성 평가하기.
- 신뢰도 임계값과 위험 임계값을 사용해 위험이 큰 출력에 점수를 매기고 플래그 지정하기.
- 응답을 샘플링하는 태스크를 Phoenix 실험으로 추적하기.

UQLM에 대한 자세한 내용은 [UQLM 논문](https://arxiv.org/abs/2504.19254)을 참고하세요.

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-client uqlm langchain-openai openai pandas
        ```

        태스크와 UQLM이 샘플링하는 LLM을 위해 `OPENAI_API_KEY`를 설정합니다.

    2. **Phoenix에 연결**

        Phoenix 클라이언트는 데이터셋과 실험을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요.

        ```python title="app.py"
        from phoenix.client import Client

        client = Client()
        ```

    3. **앱 실행**

        각 코드 블록은 같은 `app.py`의 한 부분입니다. 블록을 순서대로 실행하세요.

        **데이터셋을 만듭니다.**

        ```python title="app.py"
        import pandas as pd

        simple_dataset = [
            {
                "input": "What is the capital of France?",
                "output": "Paris is the capital of France.",
            },
            {
                "input": "Explain quantum entanglement in one sentence.",
                "output": "Quantum entanglement is when particles share a state no matter the distance, showing instant correlations.",
            },
            {
                "input": "Who won the 2023 Wimbledon men's singles?",
                "output": "Carlos Alcaraz won the 2023 Wimbledon men's singles title.",
            },
            {
                "input": "Give me three uses of sodium chloride in medicine.",
                "output": "Sodium chloride is used for IV fluids, nasal irrigation, and as a wound-cleaning solution.",
            },
        ]
        simple_df = pd.DataFrame(simple_dataset)

        dataset = client.datasets.create_dataset(
            dataframe=simple_df,
            name="cvs_evals",
            input_keys=["input"],
            output_keys=["output"],
        )
        ```

        **태스크를 정의하고 실험을 실행합니다.** 태스크는 모델에 각 질문에 대한 샘플 응답 5개를 JSON 목록으로 요청합니다.

        ```python title="app.py"
        from typing import Any, Optional

        from openai import OpenAI
        from phoenix.client.experiments import run_experiment

        openai_client = OpenAI()

        def my_task(input: dict[str, Any]) -> Optional[str]:
            prompt = f"""
            You will be given a question. I want 5 sampled responses to the question.
            You will return a list of 5 responses.
            Here is your question: {input["input"]}
            This is the expected output:
            [
                "response 1",
                "response 2",
                "response 3",
                "response 4",
                "response 5"
            ]
            """
            response = openai_client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
            )
            return response.choices[0].message.content

        experiment = run_experiment(
            dataset=dataset,
            task=my_task,
            experiment_name="my-experiment",
        )
        ```

        **UQLM용 DataFrame을 준비합니다.** ID로 각 태스크 실행을 데이터셋 예제와 맞추고, 샘플 응답을 리스트로 구문 분석합니다.

        ```python title="app.py"
        import json

        questions_by_example_id = {example["id"]: example["input"]["input"] for example in dataset.examples}
        sampled_responses_by_question = {
            questions_by_example_id[run["dataset_example_id"]]: run["output"]
            for run in experiment["task_runs"]
        }
        df = simple_df.copy()
        df["sampled_responses"] = [
            json.loads(sampled_responses_by_question[question]) for question in df["input"]
        ]
        print(df)
        ```

        **UQLM 어댑터를 정의합니다.**

        ```python title="app.py"
        from typing import Dict, List, Literal

        from langchain_core.language_models.chat_models import BaseChatModel
        from uqlm import BlackBoxUQ, WhiteBoxUQ

        async def compute_uqlm_confidence(
            dataframe: pd.DataFrame,
            prompt_col: str = "input",
            response_col: Optional[str] = None,
            sampled_responses_col: Optional[str] = None,
            blackbox_scorers: Optional[List[str]] = None,
            ensemble: Literal["mean", "median", "weighted_mean"] = "mean",
            ensemble_weights: Optional[Dict[str, float]] = None,
            risk_threshold: Optional[float] = None,
            mode: Literal["black_box", "white_box", "auto"] = "black_box",
            llm: Optional[BaseChatModel] = None,
            num_responses: int = 5,
            whitebox_scorers: Optional[List[str]] = None,
            verbose: bool = False,
        ) -> pd.DataFrame:
            """Compute per-scorer and ensemble confidence with UQLM and return merged dataframe.
            Adds columns:
              - uqlm_confidence [0,1]
              - uqlm_risk [0,1] = 1 - confidence
              - uqlm_high_risk (optional bool) if risk_threshold provided
              - uqlm_<scorer>_conf (per-scorer, if available)
            """
            blackbox_scorers = blackbox_scorers or ["noncontradiction"]
            whitebox_scorers = whitebox_scorers or ["min_probability"]
            df = dataframe.copy()
            per_scorer_cols: List[str] = []

            def _ensemble(row: pd.Series) -> float:
                vals = [row[c] for c in per_scorer_cols if bool(pd.notnull(row.get(c)))]
                if not vals:
                    return float("nan")
                if ensemble == "mean":
                    return float(sum(vals) / len(vals))
                if ensemble == "median":
                    s = sorted(vals)
                    n = len(s)
                    return float((s[n // 2] if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2))
                if ensemble == "weighted_mean" and ensemble_weights:
                    num = 0.0
                    den = 0.0
                    for c in per_scorer_cols:
                        sc = c.replace("uqlm_", "").replace("_conf", "")
                        w = float(ensemble_weights.get(sc, 0.0))
                        if sc in ensemble_weights and bool(pd.notnull(row.get(c))):
                            num += w * float(row[c])
                            den += w
                    return float(num / den) if den > 0 else float("nan")
                return float(sum(vals) / len(vals))

            prompts = df[prompt_col].tolist()
            responses = (
                df[response_col].tolist()
                if response_col is not None and response_col in df.columns
                else None
            )
            sampled = (
                df[sampled_responses_col].tolist()
                if sampled_responses_col is not None and sampled_responses_col in df.columns
                else None
            )

            if mode == "auto":
                mode_to_run = "black_box"
                if llm:
                    if hasattr(llm, "logprobs"):
                        mode_to_run = "white_box"
            else:
                mode_to_run = mode

            if mode_to_run == "black_box":
                bbuq = BlackBoxUQ(llm=llm, scorers=blackbox_scorers)
                if responses is not None and sampled is not None:
                    results = bbuq.score(
                        responses=responses, sampled_responses=sampled, show_progress_bars=False
                    )
                else:
                    results = await bbuq.generate_and_score(
                        prompts=prompts, num_responses=num_responses, show_progress_bars=False
                    )

                for sc_name, scores in (results.data or {}).items():
                    if sc_name in blackbox_scorers:
                        per_scorer_cols.append(f"uqlm_{sc_name}_conf")
                        df[f"uqlm_{sc_name}_conf"] = scores

            elif mode_to_run == "white_box":
                wbuq = WhiteBoxUQ(llm=llm, scorers=whitebox_scorers)
                if verbose:
                    print("WhiteBoxUQ.generate_and_score ...")
                results = await wbuq.generate_and_score(prompts=prompts, show_progress_bars=False)

                for sc_name, scores in (results.data or {}).items():
                    if sc_name in whitebox_scorers:
                        per_scorer_cols.append(f"uqlm_{sc_name}_conf")
                        df[f"uqlm_{sc_name}_conf"] = scores
            else:
                raise ValueError("mode must be one of {'black_box', 'white_box', 'auto'}.")

            df["uqlm_confidence"] = df.apply(_ensemble, axis=1)
            df["uqlm_risk"] = 1.0 - df["uqlm_confidence"]
            if risk_threshold is not None:
                df["uqlm_high_risk"] = df["uqlm_risk"] >= float(risk_threshold)

            return df
        ```

        **BlackBoxUQ 점수 매기기를 실행합니다.** `noncontradiction` 점수기는 처음 실행될 때 Hugging Face에서 NLI 모델(`microsoft/deberta-large-mnli`)을 다운로드합니다.

        ```python title="app.py"
        import asyncio

        uqlm_df = asyncio.run(
            compute_uqlm_confidence(
                dataframe=df,
                prompt_col="input",
                response_col="output",
                sampled_responses_col="sampled_responses",
                blackbox_scorers=["noncontradiction", "exact_match"],
                ensemble="mean",
                risk_threshold=0.3,
                mode="black_box",
                llm=None,
                num_responses=5,
                verbose=True,
            )
        )
        print(uqlm_df)
        ```

    4. **트레이스 확인**

        Phoenix에서 **Datasets**를 열고 `cvs_evals`를 선택합니다. 실험 `my-experiment`에는 질문마다 실행이 하나씩 나열됩니다. 각 실행에는 질문을 입력으로, 샘플 응답을 출력으로 하는 태스크의 트레이스가 있습니다. UQLM 점수는 `uqlm_df`에 남습니다. `uqlm_confidence`, `uqlm_risk`, `uqlm_high_risk` 열과 점수기마다 하나씩 있는 `uqlm_<scorer>_conf` 열입니다.

    이제 언어 모델 불확실성 정량화 평가를 실행했습니다. 더 나아가려면 자체 LLM 클라이언트로 응답을 생성하고 점수를 매기세요.

    ### 자체 LLM 클라이언트로 생성하고 점수 매기기

    ```python title="app.py"
    from langchain_openai import ChatOpenAI

    llm = ChatOpenAI(model="gpt-5.6-luna", temperature=1)

    uqlm_gen_df = asyncio.run(
        compute_uqlm_confidence(
            dataframe=df,
            mode="black_box",
            llm=llm,
            num_responses=5,
            blackbox_scorers=["noncontradiction", "cosine_sim"],
            ensemble="mean",
            risk_threshold=0.5,
            verbose=True,
        )
    )
    print(uqlm_gen_df)
    ```

    ### WhiteBox 점수 매기기(토큰 수준 로그 확률)

    `WhiteBoxUQ`는 LLM의 `logprobs`를 켜므로 토큰 로그 확률을 반환하는 모델을 사용하세요.

    !!! note

        UQLM 0.5는 `normalized_probability` 점수기를 `sequence_probability`로 대체했습니다. `normalized_probability`를 전달하면 `WhiteBoxUQ`에서 `ValueError`가 발생합니다.

    ```python title="app.py"
    llm_logprobs = llm
    uqlm_whitebox_df = asyncio.run(
        compute_uqlm_confidence(
            dataframe=df,
            mode="white_box",
            llm=llm_logprobs,
            whitebox_scorers=["min_probability", "sequence_probability"],
            risk_threshold=0.5,
            verbose=True,
        )
    )
    print(uqlm_whitebox_df)
    ```
