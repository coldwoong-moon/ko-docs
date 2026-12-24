<!-- 원문: https://docs.langchain.com/langsmith/custom-checkpointer | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 지정 체크포인터를 사용하는 방법

에이전트 배포에서 내장 Postgres 체크포인터를 사용자 지정 BaseCheckpointSaver 구현으로 교체합니다.

LangSmith에 에이전트를 배포하면 서버가 그래프 실행 간 상태 지속성을 처리하는 Postgres 기반 체크포인터를 기본으로 제공합니다. 이를 직접 만든 [BaseCheckpointSaver](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.base.BaseCheckpointSaver) 구현으로 교체해 다른 스토리지 백엔드를 사용할 수 있습니다.

`BaseCheckpointSaver` 인스턴스를 yield하는 비동기 컨텍스트 관리자의 경로를 제공하면 서버가 수명 주기를 자동으로 관리합니다.

!!! warning

    사용자 지정 체크포인터는 **알파** 단계입니다. 마이너 버전 업데이트에서 이 기능에 호환성이 깨지는 변경이 생길 수 있습니다.

!!! tip

    체크포인트 스토리지로 PostgreSQL 대신 MongoDB를 사용하려면 [체크포인터 백엔드 구성](configure-checkpointer.md)을 참고하세요. 이 페이지는 완전히 사용자 지정한 스토리지 백엔드를 구현하기 위한 문서입니다.

## 체크포인터 정의하기

**기존** LangSmith 애플리케이션에서 시작해, 사용자 지정 체크포인터를 yield하는 비동기 컨텍스트 관리자를 정의하는 파일을 만듭니다. 새 프로젝트를 시작한다면 CLI를 사용해 템플릿으로 앱을 만들 수 있습니다.

```bash
langgraph new --template=new-langgraph-project-python my_new_project
```

비동기 컨텍스트 관리자 패턴을 사용하면 서버가 애플리케이션 수명 주기의 적절한 시점에 데이터베이스 연결을 열고 닫을 수 있습니다.

```python
# ./src/agent/checkpointer.py
import contextlib

class MyCheckpointer(BaseCheckpointSaver):
    def __init__(self):
        super().__init__()
        # Initialize your custom checkpointer here
    ...

    @contextlib.asynccontextmanager
    async def aget(self, config: RunnableConfig):
        # Your custom logic to create a connection pool and initialize your checkpointer here.
        yield

@contextlib.asynccontextmanager
async def generate_checkpointer():
    """Yield a BaseCheckpointSaver, open for the duration of the server."""
    async with AsyncSqliteSaver.from_conn_string("./checkpoints.db") as saver:
        await saver.setup()
        yield saver
```

## 적합성 테스트 모음으로 테스트하기

대부분의 오픈 소스 체크포인터 구현은 Agent Server에 필요한 모든 작업을 아직 구현하지 않습니다. 체크포인터를 구성하기 전에 적합성 테스트 모음으로 검증해 호환성을 확인하세요.

패키지를 설치합니다.

```bash
pip install langgraph-checkpoint-conformance
```

체크포인터를 등록하고 검증을 실행합니다.

```python
import asyncio

from langgraph.checkpoint.conformance import checkpointer_test, validate

@checkpointer_test(name="MyCheckpointer")
async def my_checkpointer():
    async with MyCheckpointer(...) as saver:
        yield saver

async def main():
    report = await validate(my_checkpointer)
    report.print_report()
    assert report.passed_all_base()

asyncio.run(main())
```

테스트 모음은 체크포인터가 구현한 확장 기능을 자동으로 감지해 알맞은 테스트를 실행합니다. pytest 테스트로 실행할 수도 있습니다.

```python
import pytest

from langgraph.checkpoint.conformance import checkpointer_test, validate

@checkpointer_test(name="MyCheckpointer")
async def my_checkpointer():
    async with MyCheckpointer(...) as saver:
        yield saver

@pytest.mark.asyncio
async def test_conformance():
    report = await validate(my_checkpointer)
    report.print_report()
    assert report.passed_all_base()
```

테스트 모음이 검증하는 기본 작업과 확장 작업의 전체 목록은 [기능](#capabilities) 절을 참고하세요.

## `langgraph.json` 구성하기

[`langgraph.json` 구성 파일](application-structure.md#configuration-file-concepts)에 `checkpointer` 키를 추가합니다. `path`는 [앞에서 정의한](#define-the-checkpointer) 비동기 컨텍스트 관리자를 가리킵니다.

```json
{
  "dependencies": ["."],
  "graphs": {
    "agent": "./src/agent/graph.py:graph"
  },
  "env": ".env",
  "checkpointer": {
    "path": "./src/agent/checkpointer.py:generate_checkpointer"
  }
}
```

## 서버 시작하기

로컬에서 서버를 테스트합니다.

```bash
langgraph dev --no-browser
```

서버 로그에서 사용자 지정 체크포인터가 활성화되었음을 확인할 수 있습니다.

## 기능

서버는 시작할 때 체크포인터의 **기본**(필수) 기능과 **확장**(선택) 기능을 확인합니다. 확장 기능이 없으면 서버가 대체 방법을 사용하거나 해당 기능을 비활성화합니다.

### 기본 기능(필수)

| 메서드 | 설명 |
|---|---|
| `aput` | 체크포인트 저장 |
| `aput_writes` | 대기 중인 쓰기 저장 |
| `aget_tuple` | 체크포인트 조회 |
| `alist` | 체크포인트 목록 조회 |
| `adelete_thread` | 스레드 삭제 |

### 확장 기능(선택)

| 메서드 | 설명 | 없을 때의 대체 동작 |
|---|---|---|
| `adelete_for_runs` | 특정 실행의 체크포인트 삭제 | rollback 멀티태스크 전략을 사용할 수 없음 |
| `acopy_thread` | 스레드 복사 | 느린 대체 방법(체크포인트를 하나씩 다시 삽입) |
| `aprune` | 스레드 이력 정리 | 스레드 이력 정리를 사용할 수 없음 |

## 배포하기

이 앱은 그대로 LangSmith나 셀프 호스팅 플랫폼에 배포할 수 있습니다.

## 다음 단계

- 델타 채널 지원을 포함해 [사용자 지정 체크포인터를 만듭니다](https://docs.langchain.com/oss/python/langgraph/checkpointers#build-a-custom-checkpointer).
- [사용자 지정 저장소를 사용](custom-store.md)해 내장 장기 메모리 저장소를 교체합니다.
- LangGraph의 [지속성과 메모리](https://docs.langchain.com/oss/python/langgraph/persistence)를 알아봅니다.
