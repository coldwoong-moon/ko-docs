<!-- 원문: https://docs.ragas.io/en/stable/howtos/cli/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Ragas CLI

Ragas 명령줄 인터페이스(CLI)는 터미널에서 평가 프로젝트를 빠르게 설정하고 실험을 실행하는 도구를 제공합니다.

## 설치

CLI는 ragas 패키지에 포함되어 있습니다.

```sh
pip install ragas
```

또는 `uvx`를 사용해 설치 없이 실행합니다.

```sh
uvx ragas --help
```

## 사용 가능한 명령

### `ragas quickstart`

템플릿에서 완전한 평가 프로젝트를 만듭니다. Ragas를 시작하는 가장 빠른 방법입니다.

```sh
ragas quickstart [TEMPLATE] [OPTIONS]
```

**인수:**

- `TEMPLATE`: 템플릿 이름(선택 사항). 비워 두면 사용 가능한 템플릿을 볼 수 있습니다.

**옵션:**

- `-o, --output-dir`: 프로젝트를 만들 디렉터리(기본값: 현재 디렉터리)

**예제:**

```sh
# List available templates
ragas quickstart

# Create a RAG evaluation project
ragas quickstart rag_eval

# Create project in a specific directory
ragas quickstart rag_eval --output-dir ./my-project
```

### `ragas evals`

평가 파일을 사용해 데이터셋에 평가를 실행합니다.

```sh
ragas evals EVAL_FILE [OPTIONS]
```

**인수:**

- `EVAL_FILE`: 평가 파일의 경로(필수)

**옵션:**

- `--dataset`: 프로젝트에 있는 데이터셋의 이름(필수)
- `--metrics`: 평가할 지표 필드 이름을 쉼표로 구분한 목록(필수)
- `--baseline`: 비교 대상이 될 기준선 실험 이름(선택 사항)
- `--name`: 실험 실행의 이름(선택 사항)

**예:**

```sh
ragas evals evals.py --dataset test_data --metrics accuracy,relevance
```

### `ragas hello_world`

설치를 확인하기 위한 간단한 hello world 예제를 만듭니다.

```sh
ragas hello_world [DIRECTORY]
```

**인수:**

- `DIRECTORY`: 예제를 만들 디렉터리(기본값: 현재 디렉터리)

## 빠른 시작 템플릿

### RAG와 검색
- [RAG 평가(`rag_eval`)](rag_eval.md) - 사용자 지정 지표로 RAG 시스템을 평가합니다
- [RAG 개선(`improve_rag`)](improve_rag.md) - 단순 RAG와 에이전트 RAG 접근 방식을 비교합니다

### 에이전트 평가
- [에이전트 평가(`agent_evals`)](agent_evals.md) - 수학 문제를 푸는 AI 에이전트를 평가합니다
- [LlamaIndex 에이전트 평가(`llamaIndex_agent_evals`)](llamaIndex_agent_evals.md) - 도구 호출 지표로 LlamaIndex 에이전트를 평가합니다

### 특수 사용 사례
- [Text-to-SQL 평가(`text2sql`)](text2sql.md) - 실행 정확도로 text-to-SQL 시스템을 평가합니다
- [워크플로 평가(`workflow_eval`)](workflow_eval.md) - 복잡한 LLM 워크플로를 평가합니다
- [프롬프트 평가(`prompt_evals`)](prompt_evals.md) - 여러 프롬프트 변형을 비교합니다

### LLM 테스트
- [심사자 정렬(`judge_alignment`)](judge_alignment.md) - 심사자로서의 LLM이 사람의 기준에 얼마나 맞는지 측정합니다
- [LLM 벤치마킹(`benchmark_llm`)](benchmark_llm.md) - 여러 LLM 모델을 벤치마크하고 비교합니다

## 빠른 시작

60초 만에 실행해 보세요.

```sh
# Create project
uvx ragas quickstart rag_eval
cd rag_eval

# Install dependencies
uv sync

# Set API key
export OPENAI_API_KEY="your-key"

# Run evaluation
uv run python evals.py
```

## 다음 단계

- [RAG 평가 안내서](rag_eval.md) - rag_eval 템플릿을 자세히 설명합니다
- [RAG 개선 안내서](improve_rag.md) - 단순 RAG와 에이전트 RAG 접근 방식을 비교합니다
- [사용자 지정 지표](https://docs.ragas.io/en/stable/howtos/customizations/metrics/_write_your_own_metric/) - 자신만의 평가 지표를 만듭니다
