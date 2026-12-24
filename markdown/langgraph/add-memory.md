<!-- 원문: https://docs.langchain.com/oss/python/langgraph/add-memory | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 메모리

AI 애플리케이션이 여러 상호작용에 걸쳐 컨텍스트를 공유하려면 [메모리](https://docs.langchain.com/oss/python/concepts/memory)가 필요합니다. LangGraph에서는 두 가지 메모리를 추가할 수 있습니다.

* 에이전트 [상태](graph-api.md#state)의 일부로 [단기 메모리를 추가](#add-short-term-memory)해 여러 턴의 대화를 가능하게 합니다.
* [장기 메모리를 추가](#add-long-term-memory)해 사용자별 또는 애플리케이션 수준의 데이터를 여러 세션에 걸쳐 저장합니다.

## 단기 메모리 추가하기

**단기** 메모리(스레드 수준 [지속성](persistence.md))를 사용하면 에이전트가 여러 턴의 대화를 추적할 수 있습니다. 단기 메모리를 추가하려면 다음과 같이 합니다.

```python hl_lines="1 4 7 11"
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import StateGraph

checkpointer = InMemorySaver()

builder = StateGraph(...)
graph = builder.compile(checkpointer=checkpointer)

graph.invoke(
    {"messages": [{"role": "user", "content": "hi! i am Bob"}]},
    {"configurable": {"thread_id": "1"}},
)
```

### 프로덕션에서 사용하기

프로덕션에서는 데이터베이스 기반 체크포인터를 사용합니다.

```python hl_lines="4 6"
from langgraph.checkpoint.postgres import PostgresSaver

DB_URI = "postgresql://postgres:postgres@localhost:5432/postgres?sslmode=disable"
with PostgresSaver.from_conn_string(DB_URI) as checkpointer:
    builder = StateGraph(...)
    graph = builder.compile(checkpointer=checkpointer)
```

??? note "예제: Postgres 체크포인터 사용하기"

    ```
    pip install -U "psycopg[binary,pool]" langgraph langgraph-checkpoint-postgres
    ```

    !!! tip

        Postgres 체크포인터를 처음 사용할 때는 `checkpointer.setup()`을 호출해야 합니다.

    === "동기"

        ```python hl_lines="3 8 19 23 29 37"
        from langchain.chat_models import init_chat_model
        from langgraph.graph import StateGraph, MessagesState, START
        from langgraph.checkpoint.postgres import PostgresSaver

        model = init_chat_model(model="claude-haiku-4-5-20251001")

        DB_URI = "postgresql://postgres:postgres@localhost:5432/postgres?sslmode=disable"
        with PostgresSaver.from_conn_string(DB_URI) as checkpointer:
            # checkpointer.setup()

            def call_model(state: MessagesState):
                response = model.invoke(state["messages"])
                return {"messages": response}

            builder = StateGraph(MessagesState)
            builder.add_node(call_model)
            builder.add_edge(START, "call_model")

            graph = builder.compile(checkpointer=checkpointer)

            config = {
                "configurable": {
                    "thread_id": "1"
                }
            }

            for chunk in graph.stream(
                {"messages": [{"role": "user", "content": "hi! I'm bob"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()

            for chunk in graph.stream(
                {"messages": [{"role": "user", "content": "what's my name?"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()
        ```

    === "비동기"

        ```python hl_lines="3 8 19 23 29 37"
        from langchain.chat_models import init_chat_model
        from langgraph.graph import StateGraph, MessagesState, START
        from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver

        model = init_chat_model(model="claude-haiku-4-5-20251001")

        DB_URI = "postgresql://postgres:postgres@localhost:5432/postgres?sslmode=disable"
        async with AsyncPostgresSaver.from_conn_string(DB_URI) as checkpointer:
            # await checkpointer.setup()

            async def call_model(state: MessagesState):
                response = await model.ainvoke(state["messages"])
                return {"messages": response}

            builder = StateGraph(MessagesState)
            builder.add_node(call_model)
            builder.add_edge(START, "call_model")

            graph = builder.compile(checkpointer=checkpointer)

            config = {
                "configurable": {
                    "thread_id": "1"
                }
            }

            async for chunk in graph.astream(
                {"messages": [{"role": "user", "content": "hi! I'm bob"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()

            async for chunk in graph.astream(
                {"messages": [{"role": "user", "content": "what's my name?"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()
        ```

??? note "예제: MongoDB 체크포인터 사용하기"

    ```
    pip install -U pymongo langgraph langgraph-checkpoint-mongodb
    ```

    !!! tip

        **설정**
        [MongoDB 체크포인터](https://pypi.org/project/langgraph-checkpoint-mongodb/)를 사용하려면 MongoDB 클러스터가 필요합니다. 아직 없다면 [이 안내서](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/)를 따라 클러스터를 만드세요. 에이전트 중심의 안내는 [MongoDB Atlas를 사용한 단기 메모리](https://docs.langchain.com/oss/python/integrations/memory/mongodb-short-term-memory)를 참고하세요.

    === "동기"

        ```python hl_lines="3 8 18 22 28 36"
        from langchain.chat_models import init_chat_model
        from langgraph.graph import StateGraph, MessagesState, START
        from langgraph.checkpoint.mongodb import MongoDBSaver

        model = init_chat_model(model="claude-haiku-4-5-20251001")

        MONGODB_URI = "localhost:27017"
        with MongoDBSaver.from_conn_string(MONGODB_URI) as checkpointer:

            def call_model(state: MessagesState):
                response = model.invoke(state["messages"])
                return {"messages": response}

            builder = StateGraph(MessagesState)
            builder.add_node(call_model)
            builder.add_edge(START, "call_model")

            graph = builder.compile(checkpointer=checkpointer)

            config = {
                "configurable": {
                    "thread_id": "1"
                }
            }

            for chunk in graph.stream(
                {"messages": [{"role": "user", "content": "hi! I'm bob"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()

            for chunk in graph.stream(
                {"messages": [{"role": "user", "content": "what's my name?"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()
        ```

    === "비동기"

        ```python hl_lines="3 8 18 22 28 36"
        from langchain.chat_models import init_chat_model
        from langgraph.graph import StateGraph, MessagesState, START
        from langgraph.checkpoint.mongodb.aio import AsyncMongoDBSaver

        model = init_chat_model(model="claude-haiku-4-5-20251001")

        MONGODB_URI = "localhost:27017"
        async with AsyncMongoDBSaver.from_conn_string(MONGODB_URI) as checkpointer:

            async def call_model(state: MessagesState):
                response = await model.ainvoke(state["messages"])
                return {"messages": response}

            builder = StateGraph(MessagesState)
            builder.add_node(call_model)
            builder.add_edge(START, "call_model")

            graph = builder.compile(checkpointer=checkpointer)

            config = {
                "configurable": {
                    "thread_id": "1"
                }
            }

            async for chunk in graph.astream(
                {"messages": [{"role": "user", "content": "hi! I'm bob"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()

            async for chunk in graph.astream(
                {"messages": [{"role": "user", "content": "what's my name?"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()
        ```

??? note "예제: Redis 체크포인터 사용하기"

    ```
    pip install -U langgraph langgraph-checkpoint-redis
    ```

    !!! tip

        Redis 체크포인터를 처음 사용할 때는 `checkpointer.setup()`을 호출해야 합니다.

    === "동기"

        ```python hl_lines="3 8 19 23 29 37"
        from langchain.chat_models import init_chat_model
        from langgraph.graph import StateGraph, MessagesState, START
        from langgraph.checkpoint.redis import RedisSaver

        model = init_chat_model(model="claude-haiku-4-5-20251001")

        DB_URI = "redis://localhost:6379"
        with RedisSaver.from_conn_string(DB_URI) as checkpointer:
            # checkpointer.setup()

            def call_model(state: MessagesState):
                response = model.invoke(state["messages"])
                return {"messages": response}

            builder = StateGraph(MessagesState)
            builder.add_node(call_model)
            builder.add_edge(START, "call_model")

            graph = builder.compile(checkpointer=checkpointer)

            config = {
                "configurable": {
                    "thread_id": "1"
                }
            }

            for chunk in graph.stream(
                {"messages": [{"role": "user", "content": "hi! I'm bob"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()

            for chunk in graph.stream(
                {"messages": [{"role": "user", "content": "what's my name?"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()
        ```

    === "비동기"

        ```python hl_lines="3 8 19 23 29 37"
        from langchain.chat_models import init_chat_model
        from langgraph.graph import StateGraph, MessagesState, START
        from langgraph.checkpoint.redis.aio import AsyncRedisSaver

        model = init_chat_model(model="claude-haiku-4-5-20251001")

        DB_URI = "redis://localhost:6379"
        async with AsyncRedisSaver.from_conn_string(DB_URI) as checkpointer:
            # await checkpointer.asetup()

            async def call_model(state: MessagesState):
                response = await model.ainvoke(state["messages"])
                return {"messages": response}

            builder = StateGraph(MessagesState)
            builder.add_node(call_model)
            builder.add_edge(START, "call_model")

            graph = builder.compile(checkpointer=checkpointer)

            config = {
                "configurable": {
                    "thread_id": "1"
                }
            }

            async for chunk in graph.astream(
                {"messages": [{"role": "user", "content": "hi! I'm bob"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()

            async for chunk in graph.astream(
                {"messages": [{"role": "user", "content": "what's my name?"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()
        ```

??? note "예제: Oracle 체크포인터 사용하기"

    ```
    pip install -U langgraph langgraph-oracledb
    ```

    !!! note

        **설정**
        [Oracle 체크포인터](https://pypi.org/project/langgraph-oracledb/)를 사용하려면 Oracle AI Database 인스턴스가 필요합니다. 로컬 컨테이너(예: `gvenzl/oracle-free:23-slim`)나 OCI의 Oracle Autonomous Database 모두 사용할 수 있습니다.

    !!! tip

        Oracle 체크포인터를 처음 사용할 때는 `checkpointer.setup()`을 호출해야 합니다.

    === "동기"

        ```python hl_lines="3 8 19 23 29 37"
        from langchain.chat_models import init_chat_model
        from langgraph.graph import StateGraph, MessagesState, START
        from langgraph_oracledb.checkpoint.oracle import OracleSaver

        model = init_chat_model(model="claude-haiku-4-5-20251001")

        DB_URI = "user/password@localhost:1521/FREEPDB1"
        with OracleSaver.from_conn_string(DB_URI) as checkpointer:
            # checkpointer.setup()

            def call_model(state: MessagesState):
                response = model.invoke(state["messages"])
                return {"messages": response}

            builder = StateGraph(MessagesState)
            builder.add_node(call_model)
            builder.add_edge(START, "call_model")

            graph = builder.compile(checkpointer=checkpointer)

            config = {
                "configurable": {
                    "thread_id": "1"
                }
            }

            for chunk in graph.stream(
                {"messages": [{"role": "user", "content": "hi! I'm bob"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()

            for chunk in graph.stream(
                {"messages": [{"role": "user", "content": "what's my name?"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()
        ```

    === "비동기"

        ```python hl_lines="3 8 19 23 29 37"
        from langchain.chat_models import init_chat_model
        from langgraph.graph import StateGraph, MessagesState, START
        from langgraph_oracledb.checkpoint.oracle import AsyncOracleSaver

        model = init_chat_model(model="claude-haiku-4-5-20251001")

        DB_URI = "user/password@localhost:1521/FREEPDB1"
        async with AsyncOracleSaver.from_conn_string(DB_URI) as checkpointer:
            # await checkpointer.setup()

            async def call_model(state: MessagesState):
                response = await model.ainvoke(state["messages"])
                return {"messages": response}

            builder = StateGraph(MessagesState)
            builder.add_node(call_model)
            builder.add_edge(START, "call_model")

            graph = builder.compile(checkpointer=checkpointer)

            config = {
                "configurable": {
                    "thread_id": "1"
                }
            }

            async for chunk in graph.astream(
                {"messages": [{"role": "user", "content": "hi! I'm bob"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()

            async for chunk in graph.astream(
                {"messages": [{"role": "user", "content": "what's my name?"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()
        ```

### 서브그래프에서 사용하기

그래프에 [서브그래프](use-subgraphs.md)가 있으면 부모 그래프를 컴파일할 때만 체크포인터를 제공하면 됩니다. LangGraph가 체크포인터를 하위 서브그래프로 자동 전파합니다.

```python hl_lines="16 21 25"
from langgraph.graph import START, StateGraph
from langgraph.checkpoint.memory import InMemorySaver
from typing import TypedDict

class State(TypedDict):
    foo: str

# Subgraph

def subgraph_node_1(state: State):
    return {"foo": state["foo"] + "bar"}

subgraph_builder = StateGraph(State)
subgraph_builder.add_node(subgraph_node_1)
subgraph_builder.add_edge(START, "subgraph_node_1")
subgraph = subgraph_builder.compile()

# Parent graph

builder = StateGraph(State)
builder.add_node("node_1", subgraph)
builder.add_edge(START, "node_1")

checkpointer = InMemorySaver()
graph = builder.compile(checkpointer=checkpointer)
```

서브그래프별로 체크포인트 저장 동작을 설정할 수 있습니다. 인터럽트 지원과 상태를 유지하는 연속 실행을 포함한 지속성 수준에 대한 자세한 내용은 [서브그래프 지속성](use-subgraphs.md#subgraph-persistence)을 참고하세요.

```python hl_lines="2"
subgraph_builder = StateGraph(...)
subgraph = subgraph_builder.compile(checkpointer=True)
```

## 장기 메모리 추가하기

장기 메모리를 사용해 사용자별 또는 애플리케이션별 데이터를 여러 대화에 걸쳐 저장합니다.

```python hl_lines="1 4 7"
from langgraph.store.memory import InMemoryStore
from langgraph.graph import StateGraph

store = InMemoryStore()

builder = StateGraph(...)
graph = builder.compile(store=store)
```

### 노드 안에서 스토어에 접근하기

스토어를 지정해 그래프를 컴파일하면 LangGraph가 스토어를 노드 함수에 자동으로 주입합니다. 스토어에 접근하는 권장 방법은 `Runtime` 객체를 사용하는 것입니다.

```python hl_lines="11 12 16 24 28 37"
from dataclasses import dataclass

from langchain_core.utils.uuid import uuid7
from langgraph.graph import START, MessagesState, StateGraph
from langgraph.runtime import Runtime

@dataclass
class Context:
    user_id: str

async def call_model(state: MessagesState, runtime: Runtime[Context]):
    user_id = runtime.context.user_id
    namespace = (user_id, "memories")

    # Search for relevant memories
    memories = await runtime.store.asearch(
        namespace, query=state["messages"][-1].content, limit=3
    )
    info = "\n".join([d.value["data"] for d in memories])

    # ... Use memories in model call

    # Store a new memory
    await runtime.store.aput(
        namespace, str(uuid7()), {"data": "User prefers dark mode"}
    )

builder = StateGraph(MessagesState, context_schema=Context)
builder.add_node(call_model)
builder.add_edge(START, "call_model")
graph = builder.compile(store=store)

# Pass context at invocation time
await graph.ainvoke(
    {"messages": [{"role": "user", "content": "hi"}]},
    {"configurable": {"thread_id": "1"}},
    context=Context(user_id="1"),
)
```

### 프로덕션에서 사용하기

프로덕션에서는 데이터베이스 기반 스토어를 사용합니다.

```python hl_lines="4 6"
from langgraph.store.postgres import PostgresStore

DB_URI = "postgresql://postgres:postgres@localhost:5432/postgres?sslmode=disable"
with PostgresStore.from_conn_string(DB_URI) as store:
    builder = StateGraph(...)
    graph = builder.compile(store=store)
```

??? note "예제: Postgres 스토어 사용하기"

    ```
    pip install -U "psycopg[binary,pool]" langgraph langgraph-checkpoint-postgres
    ```

    !!! tip

        Postgres 스토어를 처음 사용할 때는 `store.setup()`을 호출해야 합니다.

    === "비동기"

        ```python hl_lines="6 7 15 17 19 21 29 39 45 51 60 70"
        from dataclasses import dataclass
        from langchain.chat_models import init_chat_model
        from langchain_core.utils.uuid import uuid7
        from langgraph.graph import StateGraph, MessagesState, START
        from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver
        from langgraph.store.postgres.aio import AsyncPostgresStore
        from langgraph.runtime import Runtime

        model = init_chat_model(model="claude-haiku-4-5-20251001")

        @dataclass
        class Context:
            user_id: str

        async def call_model(
            state: MessagesState,
            runtime: Runtime[Context],
        ):
            user_id = runtime.context.user_id
            namespace = ("memories", user_id)
            memories = await runtime.store.asearch(namespace, query=str(state["messages"][-1].content))
            info = "\n".join([d.value["data"] for d in memories])
            system_msg = f"You are a helpful assistant talking to the user. User info: {info}"

            # Store new memories if the user asks the model to remember
            last_message = state["messages"][-1]
            if "remember" in last_message.content.lower():
                memory = "User name is Bob"
                await runtime.store.aput(namespace, str(uuid7()), {"data": memory})

            response = await model.ainvoke(
                [{"role": "system", "content": system_msg}] + state["messages"]
            )
            return {"messages": response}

        DB_URI = "postgresql://postgres:postgres@localhost:5432/postgres?sslmode=disable"

        async with (
            AsyncPostgresStore.from_conn_string(DB_URI) as store,
            AsyncPostgresSaver.from_conn_string(DB_URI) as checkpointer,
        ):
            # await store.setup()
            # await checkpointer.setup()

            builder = StateGraph(MessagesState, context_schema=Context)
            builder.add_node(call_model)
            builder.add_edge(START, "call_model")

            graph = builder.compile(
                checkpointer=checkpointer,
                store=store,
            )

            config = {"configurable": {"thread_id": "1"}}
            async for chunk in graph.astream(
                {"messages": [{"role": "user", "content": "Hi! Remember: my name is Bob"}]},
                config,
                stream_mode="values",
                version="v2",
                context=Context(user_id="1"),
            ):
                chunk["data"]["messages"][-1].pretty_print()

            config = {"configurable": {"thread_id": "2"}}
            async for chunk in graph.astream(
                {"messages": [{"role": "user", "content": "what is my name?"}]},
                config,
                stream_mode="values",
                version="v2",
                context=Context(user_id="1"),
            ):
                chunk["data"]["messages"][-1].pretty_print()
        ```

    === "동기"

        ```python hl_lines="6 7 15 17 19 21 29 39 45 51 60 70"
        from dataclasses import dataclass
        from langchain.chat_models import init_chat_model
        from langchain_core.utils.uuid import uuid7
        from langgraph.graph import StateGraph, MessagesState, START
        from langgraph.checkpoint.postgres import PostgresSaver
        from langgraph.store.postgres import PostgresStore
        from langgraph.runtime import Runtime

        model = init_chat_model(model="claude-haiku-4-5-20251001")

        @dataclass
        class Context:
            user_id: str

        def call_model(
            state: MessagesState,
            runtime: Runtime[Context],
        ):
            user_id = runtime.context.user_id
            namespace = ("memories", user_id)
            memories = runtime.store.search(namespace, query=str(state["messages"][-1].content))
            info = "\n".join([d.value["data"] for d in memories])
            system_msg = f"You are a helpful assistant talking to the user. User info: {info}"

            # Store new memories if the user asks the model to remember
            last_message = state["messages"][-1]
            if "remember" in last_message.content.lower():
                memory = "User name is Bob"
                runtime.store.put(namespace, str(uuid7()), {"data": memory})

            response = model.invoke(
                [{"role": "system", "content": system_msg}] + state["messages"]
            )
            return {"messages": response}

        DB_URI = "postgresql://postgres:postgres@localhost:5432/postgres?sslmode=disable"

        with (
            PostgresStore.from_conn_string(DB_URI) as store,
            PostgresSaver.from_conn_string(DB_URI) as checkpointer,
        ):
            # store.setup()
            # checkpointer.setup()

            builder = StateGraph(MessagesState, context_schema=Context)
            builder.add_node(call_model)
            builder.add_edge(START, "call_model")

            graph = builder.compile(
                checkpointer=checkpointer,
                store=store,
            )

            config = {"configurable": {"thread_id": "1"}}
            for chunk in graph.stream(
                {"messages": [{"role": "user", "content": "Hi! Remember: my name is Bob"}]},
                config,
                stream_mode="values",
                version="v2",
                context=Context(user_id="1"),
            ):
                chunk["data"]["messages"][-1].pretty_print()

            config = {"configurable": {"thread_id": "2"}}
            for chunk in graph.stream(
                {"messages": [{"role": "user", "content": "what is my name?"}]},
                config,
                stream_mode="values",
                version="v2",
                context=Context(user_id="1"),
            ):
                chunk["data"]["messages"][-1].pretty_print()
        ```

??? note "예제: MongoDB 스토어 사용하기"

    ```
    pip install -U langgraph-store-mongodb langgraph-checkpoint-mongodb
    ```

    !!! tip

        `query`를 사용한 시맨틱 검색에는 MongoDB Vector Search(`$vectorSearch`)가 필요하며, 이는 [MongoDB Atlas](https://www.mongodb.com/docs/atlas/)나 [Search 및 Vector Search](https://www.mongodb.com/docs/search/self-managed/current/)(`mongot`)를 갖춘 자체 관리형 MongoDB에서 실행됩니다. `mongot` 없이 `mongod`만으로는 충분하지 않습니다. 스토어를 열 때 `create_vector_index_config`로 만든 `index_config`를 전달하세요. 인덱스 생성은 기본 대기 시간 15초를 넘길 수 있으므로 첫 실행에서는 `auto_index_timeout`을 더 높게 설정하세요. Atlas 클러스터 설정은 [이 안내서](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/)를 참고하세요. 벡터 인덱스 설정과 에이전트 중심의 안내는 [MongoDB Atlas를 사용한 장기 메모리](https://docs.langchain.com/oss/python/integrations/memory/mongodb-long-term-memory)를 참고하세요.

    === "비동기"

        ```python hl_lines="7 9 10 22 24 26 28 36 44 47 49 54 60 72 82"
        import os
        from collections.abc import Sequence
        from dataclasses import dataclass
        from uuid import uuid4

        from langchain.chat_models import init_chat_model
        from langgraph.checkpoint.mongodb import MongoDBSaver
        from langgraph.graph import StateGraph, MessagesState, START
        from langgraph.runtime import Runtime
        from langgraph.store.mongodb import MongoDBStore, create_vector_index_config

        model = init_chat_model(model="claude-haiku-4-5-20251001")

        def embed(texts: Sequence[str]) -> list[list[float]]:
            # Replace with an embeddings model or LangChain Embeddings instance
            return [[1.0, 2.0] for _ in texts]

        @dataclass
        class Context:
            user_id: str

        async def call_model(
            state: MessagesState,
            runtime: Runtime[Context],
        ):
            user_id = runtime.context.user_id
            namespace = ("memories", user_id)
            memories = await runtime.store.asearch(namespace, query=str(state["messages"][-1].content))
            info = "\n".join([d.value["data"] for d in memories])
            system_msg = f"You are a helpful assistant talking to the user. User info: {info}"

            # Store new memories if the user asks the model to remember
            last_message = state["messages"][-1]
            if "remember" in last_message.content.lower():
                memory = "User name is Bob"
                await runtime.store.aput(namespace, str(uuid4()), {"data": memory})

            response = await model.ainvoke(
                [{"role": "system", "content": system_msg}] + state["messages"]
            )
            return {"messages": response}

        MONGODB_ATLAS_URI = os.environ["MONGODB_ATLAS_URI"]
        index_config = create_vector_index_config(embed=embed, dims=2, fields=["data"])

        with (
            MongoDBStore.from_conn_string(
                MONGODB_ATLAS_URI,
                index_config=index_config,
                auto_index_timeout=120,
            ) as store,
            MongoDBSaver.from_conn_string(MONGODB_ATLAS_URI) as checkpointer,
        ):
            builder = StateGraph(MessagesState, context_schema=Context)
            builder.add_node(call_model)
            builder.add_edge(START, "call_model")

            graph = builder.compile(
                checkpointer=checkpointer,
                store=store,
            )

            import asyncio

            async def run():
                config = {"configurable": {"thread_id": "1"}}
                async for chunk in graph.astream(
                    {"messages": [{"role": "user", "content": "Hi! Remember: my name is Bob"}]},
                    config,
                    stream_mode="values",
                    version="v2",
                    context=Context(user_id="1"),
                ):
                    chunk["data"]["messages"][-1].pretty_print()

                config = {"configurable": {"thread_id": "2"}}
                async for chunk in graph.astream(
                    {"messages": [{"role": "user", "content": "what is my name?"}]},
                    config,
                    stream_mode="values",
                    version="v2",
                    context=Context(user_id="1"),
                ):
                    chunk["data"]["messages"][-1].pretty_print()

            asyncio.run(run())
        ```

    === "동기"

        ```python hl_lines="7 9 10 22 24 26 28 36 44 47 49 54 60 69 79"
        import os
        from collections.abc import Sequence
        from dataclasses import dataclass
        from uuid import uuid4

        from langchain.chat_models import init_chat_model
        from langgraph.checkpoint.mongodb import MongoDBSaver
        from langgraph.graph import StateGraph, MessagesState, START
        from langgraph.runtime import Runtime
        from langgraph.store.mongodb import MongoDBStore, create_vector_index_config

        model = init_chat_model(model="claude-haiku-4-5-20251001")

        def embed(texts: Sequence[str]) -> list[list[float]]:
            # Replace with an embeddings model or LangChain Embeddings instance
            return [[1.0, 2.0] for _ in texts]

        @dataclass
        class Context:
            user_id: str

        def call_model(
            state: MessagesState,
            runtime: Runtime[Context],
        ):
            user_id = runtime.context.user_id
            namespace = ("memories", user_id)
            memories = runtime.store.search(namespace, query=str(state["messages"][-1].content))
            info = "\n".join([d.value["data"] for d in memories])
            system_msg = f"You are a helpful assistant talking to the user. User info: {info}"

            # Store new memories if the user asks the model to remember
            last_message = state["messages"][-1]
            if "remember" in last_message.content.lower():
                memory = "User name is Bob"
                runtime.store.put(namespace, str(uuid4()), {"data": memory})

            response = model.invoke(
                [{"role": "system", "content": system_msg}] + state["messages"]
            )
            return {"messages": response}

        MONGODB_ATLAS_URI = os.environ["MONGODB_ATLAS_URI"]
        index_config = create_vector_index_config(embed=embed, dims=2, fields=["data"])

        with (
            MongoDBStore.from_conn_string(
                MONGODB_ATLAS_URI,
                index_config=index_config,
                auto_index_timeout=120,
            ) as store,
            MongoDBSaver.from_conn_string(MONGODB_ATLAS_URI) as checkpointer,
        ):
            builder = StateGraph(MessagesState, context_schema=Context)
            builder.add_node(call_model)
            builder.add_edge(START, "call_model")

            graph = builder.compile(
                checkpointer=checkpointer,
                store=store,
            )

            config = {"configurable": {"thread_id": "1"}}
            for chunk in graph.stream(
                {"messages": [{"role": "user", "content": "Hi! Remember: my name is Bob"}]},
                config,
                stream_mode="values",
                version="v2",
                context=Context(user_id="1"),
            ):
                chunk["data"]["messages"][-1].pretty_print()

            config = {"configurable": {"thread_id": "2"}}
            for chunk in graph.stream(
                {"messages": [{"role": "user", "content": "what is my name?"}]},
                config,
                stream_mode="values",
                version="v2",
                context=Context(user_id="1"),
            ):
                chunk["data"]["messages"][-1].pretty_print()
        ```

??? note "예제: Redis 스토어 사용하기"

    ```
    pip install -U langgraph langgraph-checkpoint-redis
    ```

    !!! tip

        [Redis 스토어](https://pypi.org/project/langgraph-checkpoint-redis/)를 처음 사용할 때는 `store.setup()`을 호출해야 합니다.

    === "비동기"

        ```python hl_lines="6 7 15 17 19 21 29 39 45 51 60 70"
        from dataclasses import dataclass
        from langchain.chat_models import init_chat_model
        from langchain_core.utils.uuid import uuid7
        from langgraph.graph import StateGraph, MessagesState, START
        from langgraph.checkpoint.redis.aio import AsyncRedisSaver
        from langgraph.store.redis.aio import AsyncRedisStore
        from langgraph.runtime import Runtime

        model = init_chat_model(model="claude-haiku-4-5-20251001")

        @dataclass
        class Context:
            user_id: str

        async def call_model(
            state: MessagesState,
            runtime: Runtime[Context],
        ):
            user_id = runtime.context.user_id
            namespace = ("memories", user_id)
            memories = await runtime.store.asearch(namespace, query=str(state["messages"][-1].content))
            info = "\n".join([d.value["data"] for d in memories])
            system_msg = f"You are a helpful assistant talking to the user. User info: {info}"

            # Store new memories if the user asks the model to remember
            last_message = state["messages"][-1]
            if "remember" in last_message.content.lower():
                memory = "User name is Bob"
                await runtime.store.aput(namespace, str(uuid7()), {"data": memory})

            response = await model.ainvoke(
                [{"role": "system", "content": system_msg}] + state["messages"]
            )
            return {"messages": response}

        DB_URI = "redis://localhost:6379"

        async with (
            AsyncRedisStore.from_conn_string(DB_URI) as store,
            AsyncRedisSaver.from_conn_string(DB_URI) as checkpointer,
        ):
            # await store.setup()
            # await checkpointer.asetup()

            builder = StateGraph(MessagesState, context_schema=Context)
            builder.add_node(call_model)
            builder.add_edge(START, "call_model")

            graph = builder.compile(
                checkpointer=checkpointer,
                store=store,
            )

            config = {"configurable": {"thread_id": "1"}}
            async for chunk in graph.astream(
                {"messages": [{"role": "user", "content": "Hi! Remember: my name is Bob"}]},
                config,
                stream_mode="values",
                version="v2",
                context=Context(user_id="1"),
            ):
                chunk["data"]["messages"][-1].pretty_print()

            config = {"configurable": {"thread_id": "2"}}
            async for chunk in graph.astream(
                {"messages": [{"role": "user", "content": "what is my name?"}]},
                config,
                stream_mode="values",
                version="v2",
                context=Context(user_id="1"),
            ):
                chunk["data"]["messages"][-1].pretty_print()
        ```

    === "동기"

        ```python hl_lines="6 7 15 17 19 21 29 39 45 51 60 70"
        from dataclasses import dataclass
        from langchain.chat_models import init_chat_model
        from langchain_core.utils.uuid import uuid7
        from langgraph.graph import StateGraph, MessagesState, START
        from langgraph.checkpoint.redis import RedisSaver
        from langgraph.store.redis import RedisStore
        from langgraph.runtime import Runtime

        model = init_chat_model(model="claude-haiku-4-5-20251001")

        @dataclass
        class Context:
            user_id: str

        def call_model(
            state: MessagesState,
            runtime: Runtime[Context],
        ):
            user_id = runtime.context.user_id
            namespace = ("memories", user_id)
            memories = runtime.store.search(namespace, query=str(state["messages"][-1].content))
            info = "\n".join([d.value["data"] for d in memories])
            system_msg = f"You are a helpful assistant talking to the user. User info: {info}"

            # Store new memories if the user asks the model to remember
            last_message = state["messages"][-1]
            if "remember" in last_message.content.lower():
                memory = "User name is Bob"
                runtime.store.put(namespace, str(uuid7()), {"data": memory})

            response = model.invoke(
                [{"role": "system", "content": system_msg}] + state["messages"]
            )
            return {"messages": response}

        DB_URI = "redis://localhost:6379"

        with (
            RedisStore.from_conn_string(DB_URI) as store,
            RedisSaver.from_conn_string(DB_URI) as checkpointer,
        ):
            store.setup()
            checkpointer.setup()

            builder = StateGraph(MessagesState, context_schema=Context)
            builder.add_node(call_model)
            builder.add_edge(START, "call_model")

            graph = builder.compile(
                checkpointer=checkpointer,
                store=store,
            )

            config = {"configurable": {"thread_id": "1"}}
            for chunk in graph.stream(
                {"messages": [{"role": "user", "content": "Hi! Remember: my name is Bob"}]},
                config,
                stream_mode="values",
                version="v2",
                context=Context(user_id="1"),
            ):
                chunk["data"]["messages"][-1].pretty_print()

            config = {"configurable": {"thread_id": "2"}}
            for chunk in graph.stream(
                {"messages": [{"role": "user", "content": "what is my name?"}]},
                config,
                stream_mode="values",
                version="v2",
                context=Context(user_id="1"),
            ):
                chunk["data"]["messages"][-1].pretty_print()
        ```

??? note "예제: Oracle 스토어 사용하기"

    ```
    pip install -U langgraph langgraph-oracledb langchain-openai
    ```

    !!! note

        **설정**
        [Oracle 스토어](https://pypi.org/project/langgraph-oracledb/)를 사용하려면 Oracle AI Database 인스턴스가 필요합니다. 시맨틱 `search`에 사용하는 벡터 인덱스에는 [Oracle AI Vector Search](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/)가 필요합니다.

    !!! tip

        Oracle 스토어와 체크포인터를 처음 사용할 때는 `store.setup()`과 `checkpointer.setup()`을 호출해야 합니다.

    === "동기"

        ```python hl_lines="9 17 19 30 34 42 55 60 61 66 74 81"

        from langchain.chat_models import init_chat_model
        from langchain.embeddings import init_embeddings
        from langchain_core.runnables import RunnableConfig
        from langchain_core.utils.uuid import uuid7
        from langgraph.graph import StateGraph, MessagesState, START
        from langgraph.store.base import BaseStore
        from langgraph_oracledb.checkpoint.oracle import OracleSaver
        from langgraph_oracledb.store.oracle import OracleStore

        model = init_chat_model(model="claude-haiku-4-5-20251001")
        embeddings = init_embeddings("openai:text-embedding-3-small")

        DB_URI = "user/password@localhost:1521/FREEPDB1"

        with (
            OracleStore.from_conn_string(
                DB_URI,
                index={"embed": embeddings, "dims": 1536},
            ) as store,
            OracleSaver.from_conn_string(DB_URI) as checkpointer,
        ):
            store.setup()
            checkpointer.setup()

            def call_model(
                state: MessagesState,
                config: RunnableConfig,
                *,
                store: BaseStore,
            ):
                user_id = config["configurable"]["user_id"]
                namespace = ("memories", user_id)
                memories = store.search(namespace, query=str(state["messages"][-1].content))
                info = "\n".join([d.value["data"] for d in memories])
                system_msg = f"You are a helpful assistant talking to the user. User info: {info}"

                # Store new memories if the user asks the model to remember
                last_message = state["messages"][-1]
                if "remember" in last_message.content.lower():
                    memory = "User name is Bob"
                    store.put(namespace, str(uuid7()), {"data": memory})

                response = model.invoke(
                    [{"role": "system", "content": system_msg}] + state["messages"]
                )
                return {"messages": response}

            builder = StateGraph(MessagesState)
            builder.add_node(call_model)
            builder.add_edge(START, "call_model")

            graph = builder.compile(
                checkpointer=checkpointer,
                store=store,
            )

            config = {
                "configurable": {
                    "thread_id": "1",
                    "user_id": "1",
                }
            }
            for chunk in graph.stream(
                {"messages": [{"role": "user", "content": "Hi! Remember: my name is Bob"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()

            config = {
                "configurable": {
                    "thread_id": "2",
                    "user_id": "1",
                }
            }

            for chunk in graph.stream(
                {"messages": [{"role": "user", "content": "what is my name?"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()
        ```

    === "비동기"

        ```python hl_lines="9 17 19 30 34 42 55 60 61 66 74 81"

        from langchain.chat_models import init_chat_model
        from langchain.embeddings import init_embeddings
        from langchain_core.runnables import RunnableConfig
        from langchain_core.utils.uuid import uuid7
        from langgraph.graph import StateGraph, MessagesState, START
        from langgraph.store.base import BaseStore
        from langgraph_oracledb.checkpoint.oracle import AsyncOracleSaver
        from langgraph_oracledb.store.oracle import AsyncOracleStore

        model = init_chat_model(model="claude-haiku-4-5-20251001")
        embeddings = init_embeddings("openai:text-embedding-3-small")

        DB_URI = "user/password@localhost:1521/FREEPDB1"

        async with (
            AsyncOracleStore.from_conn_string(
                DB_URI,
                index={"embed": embeddings, "dims": 1536},
            ) as store,
            AsyncOracleSaver.from_conn_string(DB_URI) as checkpointer,
        ):
            await store.setup()
            await checkpointer.setup()

            async def call_model(
                state: MessagesState,
                config: RunnableConfig,
                *,
                store: BaseStore,
            ):
                user_id = config["configurable"]["user_id"]
                namespace = ("memories", user_id)
                memories = await store.asearch(namespace, query=str(state["messages"][-1].content))
                info = "\n".join([d.value["data"] for d in memories])
                system_msg = f"You are a helpful assistant talking to the user. User info: {info}"

                # Store new memories if the user asks the model to remember
                last_message = state["messages"][-1]
                if "remember" in last_message.content.lower():
                    memory = "User name is Bob"
                    await store.aput(namespace, str(uuid7()), {"data": memory})

                response = await model.ainvoke(
                    [{"role": "system", "content": system_msg}] + state["messages"]
                )
                return {"messages": response}

            builder = StateGraph(MessagesState)
            builder.add_node(call_model)
            builder.add_edge(START, "call_model")

            graph = builder.compile(
                checkpointer=checkpointer,
                store=store,
            )

            config = {
                "configurable": {
                    "thread_id": "1",
                    "user_id": "1",
                }
            }
            async for chunk in graph.astream(
                {"messages": [{"role": "user", "content": "Hi! Remember: my name is Bob"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()

            config = {
                "configurable": {
                    "thread_id": "2",
                    "user_id": "1",
                }
            }

            async for chunk in graph.astream(
                {"messages": [{"role": "user", "content": "what is my name?"}]},
                config,
                stream_mode="values",
                version="v2",
            ):
                chunk["data"]["messages"][-1].pretty_print()
        ```

### 시맨틱 검색 사용하기

그래프의 메모리 스토어에서 시맨틱 검색을 활성화하면 그래프 에이전트가 의미 유사도로 스토어의 항목을 검색할 수 있습니다.

```python
from langchain.embeddings import init_embeddings
from langgraph.store.memory import InMemoryStore

# Create store with semantic search enabled
embeddings = init_embeddings("openai:text-embedding-3-small")
store = InMemoryStore(
    index={
        "embed": embeddings,
        "dims": 1536,
    }
)

store.put(("user_123", "memories"), "1", {"text": "I love pizza"})
store.put(("user_123", "memories"), "2", {"text": "I am a plumber"})

items = store.search(
    ("user_123", "memories"), query="I'm hungry", limit=1
)
```

??? note "시맨틱 검색을 사용한 장기 메모리"

    ```python hl_lines="6 22 24"

    from langchain.embeddings import init_embeddings
    from langchain.chat_models import init_chat_model
    from langgraph.store.memory import InMemoryStore
    from langgraph.graph import START, MessagesState, StateGraph
    from langgraph.runtime import Runtime

    model = init_chat_model("gpt-5.4-mini")

    # Create store with semantic search enabled
    embeddings = init_embeddings("openai:text-embedding-3-small")
    store = InMemoryStore(
        index={
            "embed": embeddings,
            "dims": 1536,
        }
    )

    store.put(("user_123", "memories"), "1", {"text": "I love pizza"})
    store.put(("user_123", "memories"), "2", {"text": "I am a plumber"})

    async def chat(state: MessagesState, runtime: Runtime):
        # Search based on user's last message
        items = await runtime.store.asearch(
            ("user_123", "memories"), query=state["messages"][-1].content
        )
        memories = "\n".join(
            item.value["text"]
            for item in items
            if item.score is not None and item.score > 0.2
        )
        memories = f"## Memories of user\n{memories}" if memories else ""
        response = await model.ainvoke(
            [
                {"role": "system", "content": f"You are a helpful assistant.\n{memories}"},
                *state["messages"],
            ]
        )
        return {"messages": [response]}

    builder = StateGraph(MessagesState)
    builder.add_node(chat)
    builder.add_edge(START, "chat")
    graph = builder.compile(store=store)

    async for chunk in graph.astream(
        input={"messages": [{"role": "user", "content": "I'm hungry"}]},
        stream_mode="messages",
        version="v2",
    ):
        message, metadata = chunk["data"]
        print(message.content, end="")
    ```

## 단기 메모리 관리하기

[단기 메모리](#add-short-term-memory)를 활성화하면 체크포인터가 같은 스레드 안에서 턴을 넘어 그래프 상태를 저장합니다. 상태의 어떤 데이터를 모델 입력에 포함할지는 모델을 호출하는 노드가 제어합니다. 상태를 저장한다고 해서 전체가 모델로 자동 전송되지는 않습니다. 긴 메시지 이력을 모델에 전달하면 컨텍스트 윈도를 초과할 수 있습니다. 흔한 해결책은 다음과 같습니다.

* [메시지 잘라 내기](#trim-messages): (LLM을 호출하기 전에) 처음 또는 마지막 N개의 메시지를 제거합니다
* 현재 그래프 상태에서 [메시지 삭제하기](#delete-messages). 메시지는 이전 체크포인트에 여전히 남아 있을 수 있습니다. 체크포인터에서 스레드의 저장된 상태와 이력을 지우려면 [스레드의 모든 체크포인트를 삭제](#delete-all-checkpoints-for-a-thread)하세요.
* [메시지 요약하기](#summarize-messages): 이력의 이전 메시지를 요약하고 요약으로 대체합니다
* 메시지 이력을 저장하고 조회하기 위해 [체크포인트 관리하기](#manage-checkpoints)
* 사용자 지정 전략(예: 메시지 필터링 등)

이렇게 하면 에이전트가 LLM의 컨텍스트 윈도를 초과하지 않으면서 대화를 추적할 수 있습니다.

### 메시지 잘라 내기

대부분의 LLM에는 지원하는 최대 컨텍스트 윈도(토큰 단위)가 있습니다. 메시지를 언제 잘라 낼지 결정하는 한 가지 방법은 메시지 이력의 토큰을 세고 그 한도에 가까워지면 잘라 내는 것입니다. LangChain을 사용한다면 메시지 잘라 내기 유틸리티를 사용해 리스트에서 유지할 토큰 수와, 경계를 처리하는 `strategy`(예: 마지막 `max_tokens` 유지)를 지정할 수 있습니다.

다음 예제에서 노드는 상태에서 메시지를 제거하지 않고 잘라 낸 메시지 리스트를 모델에 전달합니다.

메시지 이력을 잘라 내려면 [`trim_messages`](https://reference.langchain.com/python/langchain-core/messages/utils/trim_messages) 함수를 사용합니다.

```python hl_lines="1 2 3 4 7"
from langchain_core.messages.utils import (
    trim_messages,
    count_tokens_approximately
)

def call_model(state: MessagesState):
    messages = trim_messages(
        state["messages"],
        strategy="last",
        token_counter=count_tokens_approximately,
        max_tokens=128,
        start_on="human",
        end_on=("human", "tool"),
    )
    response = model.invoke(messages)
    return {"messages": [response]}

builder = StateGraph(MessagesState)
builder.add_node(call_model)
...
```

??? note "전체 예제: 메시지 잘라 내기"

    ```python hl_lines="3 4 12"
    from langchain.chat_models import init_chat_model
    from langchain_core.messages.utils import (
        count_tokens_approximately,
        trim_messages,
    )
    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.graph import START, MessagesState, StateGraph

    model = init_chat_model("claude-sonnet-4-6")

    def call_model(state: MessagesState):
        messages = trim_messages(
            state["messages"],
            strategy="last",
            token_counter=count_tokens_approximately,
            max_tokens=128,
            start_on="human",
            end_on=("human", "tool"),
        )
        response = model.invoke(messages)
        return {"messages": [response]}

    checkpointer = InMemorySaver()
    builder = StateGraph(MessagesState)
    builder.add_node(call_model)
    builder.add_edge(START, "call_model")
    graph = builder.compile(checkpointer=checkpointer)

    config = {"configurable": {"thread_id": "1"}}
    graph.invoke({"messages": "hi, my name is bob"}, config)
    graph.invoke({"messages": "write a short poem about cats"}, config)
    graph.invoke({"messages": "now do the same but for dogs"}, config)
    final_response = graph.invoke({"messages": "what's my name?"}, config)

    final_response["messages"][-1].pretty_print()
    ```

    ```
    ================================== Ai Message ==================================

    Your name is Bob, as you mentioned when you first introduced yourself.
    ```

### 메시지 삭제하기

메시지 이력을 관리하기 위해 그래프 상태에서 메시지를 삭제할 수 있습니다. 특정 메시지를 제거하거나 전체 메시지 이력을 비우고 싶을 때 유용합니다.

그래프 상태에서 메시지를 삭제하려면 `RemoveMessage`를 사용합니다. `RemoveMessage`가 작동하려면 [`MessagesState`](graph-api.md#messagesstate)처럼 [`add_messages`](https://reference.langchain.com/python/langgraph/graph/message/add_messages) [리듀서](graph-api.md#reducers)가 있는 상태 키를 사용해야 합니다.

특정 메시지를 제거하려면 다음과 같이 합니다.

```python hl_lines="1 7"
from langchain.messages import RemoveMessage

def delete_messages(state):
    messages = state["messages"]
    if len(messages) > 2:
        # remove the earliest two messages
        return {"messages": [RemoveMessage(id=m.id) for m in messages[:2]]}
```

**모든** 메시지를 제거하려면 다음과 같이 합니다.

```python hl_lines="1 4"
from langgraph.graph.message import REMOVE_ALL_MESSAGES

def delete_messages(state):
    return {"messages": [RemoveMessage(id=REMOVE_ALL_MESSAGES)]}
```

!!! warning

    메시지를 삭제할 때는 결과로 남는 메시지 이력이 유효한지 **반드시 확인하세요**. 사용하는 LLM 제공자의 제한을 확인하세요. 예를 들면 다음과 같습니다.

    * 일부 제공자는 메시지 이력이 `user` 메시지로 시작할 것을 요구합니다.
    * 대부분의 제공자는 도구 호출이 있는 `assistant` 메시지 뒤에 해당하는 `tool` 결과 메시지가 이어질 것을 요구합니다.

??? note "전체 예제: 메시지 삭제하기"

    ```python hl_lines="1 7"
    from langchain.messages import RemoveMessage

    def delete_messages(state):
        messages = state["messages"]
        if len(messages) > 2:
            # remove the earliest two messages
            return {"messages": [RemoveMessage(id=m.id) for m in messages[:2]]}

    def call_model(state: MessagesState):
        response = model.invoke(state["messages"])
        return {"messages": response}

    builder = StateGraph(MessagesState)
    builder.add_sequence([call_model, delete_messages])
    builder.add_edge(START, "call_model")

    checkpointer = InMemorySaver()
    app = builder.compile(checkpointer=checkpointer)
    config = {"configurable": {"thread_id": "1"}}

    for event in app.stream(
        {"messages": [{"role": "user", "content": "hi! I'm bob"}]},
        config,
        stream_mode="values",
        version="v2",
    ):
        print([(message.type, message.content) for message in event["data"]["messages"]])

    for event in app.stream(
        {"messages": [{"role": "user", "content": "what's my name?"}]},
        config,
        stream_mode="values",
        version="v2",
    ):
        print([(message.type, message.content) for message in event["data"]["messages"]])
    ```

    ```
    [('human', "hi! I'm bob")]
    [('human', "hi! I'm bob"), ('ai', 'Hi Bob! How are you doing today? Is there anything I can help you with?')]
    [('human', "hi! I'm bob"), ('ai', 'Hi Bob! How are you doing today? Is there anything I can help you with?'), ('human', "what's my name?")]
    [('human', "hi! I'm bob"), ('ai', 'Hi Bob! How are you doing today? Is there anything I can help you with?'), ('human', "what's my name?"), ('ai', 'Your name is Bob.')]
    [('human', "what's my name?"), ('ai', 'Your name is Bob.')]
    ```

### 메시지 요약하기

위와 같이 메시지를 잘라 내거나 제거하면 메시지 대기열을 솎아 내면서 정보를 잃을 수 있다는 문제가 있습니다. 그래서 일부 애플리케이션에서는 채팅 모델로 메시지 이력을 요약하는 더 정교한 접근법이 유용합니다.

![요약](../../langgraph/img/summary.png.webp)

프롬프팅과 오케스트레이션 로직을 사용해 메시지 이력을 요약할 수 있습니다. 예를 들어 LangGraph에서는 [`MessagesState`](graph-api.md#working-with-messages-in-graph-state)를 확장해 `summary` 키를 포함할 수 있습니다.

```python
from langgraph.graph import MessagesState
class State(MessagesState):
    summary: str
```

그런 다음 기존 요약을 다음 요약의 컨텍스트로 사용해 채팅 이력의 요약을 생성할 수 있습니다. 이 `summarize_conversation` 노드는 `messages` 상태 키에 메시지가 어느 정도 쌓인 뒤에 호출할 수 있습니다.

```python
def summarize_conversation(state: State):

    # First, we get any existing summary
    summary = state.get("summary", "")

    # Create our summarization prompt
    if summary:

        # A summary already exists
        summary_message = (
            f"This is a summary of the conversation to date: {summary}\n\n"
            "Extend the summary by taking into account the new messages above:"
        )

    else:
        summary_message = "Create a summary of the conversation above:"

    # Add prompt to our history
    messages = state["messages"] + [HumanMessage(content=summary_message)]
    response = model.invoke(messages)

    # Delete all but the 2 most recent messages
    delete_messages = [RemoveMessage(id=m.id) for m in state["messages"][:-2]]
    return {"summary": response.content, "messages": delete_messages}
```

??? note "전체 예제: 메시지 요약하기"

    ```python hl_lines="8 14 16 20 28 35"
    from typing import Any, TypedDict

    from langchain.chat_models import init_chat_model
    from langchain.messages import AnyMessage
    from langchain_core.messages.utils import count_tokens_approximately
    from langgraph.graph import StateGraph, START, MessagesState
    from langgraph.checkpoint.memory import InMemorySaver
    from langmem.short_term import SummarizationNode, RunningSummary

    model = init_chat_model("claude-sonnet-4-6")
    summarization_model = model.bind(max_tokens=128)

    class State(MessagesState):
        context: dict[str, RunningSummary]

    class LLMInputState(TypedDict):
        summarized_messages: list[AnyMessage]
        context: dict[str, RunningSummary]

    summarization_node = SummarizationNode(
        token_counter=count_tokens_approximately,
        model=summarization_model,
        max_tokens=256,
        max_tokens_before_summary=256,
        max_summary_tokens=128,
    )

    def call_model(state: LLMInputState):
        response = model.invoke(state["summarized_messages"])
        return {"messages": [response]}

    checkpointer = InMemorySaver()
    builder = StateGraph(State)
    builder.add_node(call_model)
    builder.add_node("summarize", summarization_node)
    builder.add_edge(START, "summarize")
    builder.add_edge("summarize", "call_model")
    graph = builder.compile(checkpointer=checkpointer)

    # Invoke the graph
    config = {"configurable": {"thread_id": "1"}}
    graph.invoke({"messages": "hi, my name is bob"}, config)
    graph.invoke({"messages": "write a short poem about cats"}, config)
    graph.invoke({"messages": "now do the same but for dogs"}, config)
    final_response = graph.invoke({"messages": "what's my name?"}, config)

    final_response["messages"][-1].pretty_print()
    print("\nSummary:", final_response["context"]["running_summary"].summary)
    ```

    1. 누적 요약을 `context` 필드에 보관합니다

    (`SummarizationNode`가 기대하는 필드).

    1. 필터링에만 사용할 비공개 상태를 정의합니다

    (`call_model` 노드의 입력용).

    1. 요약 노드가 반환한 메시지를 분리하기 위해 여기서 비공개 입력 상태를 전달합니다

    ```
    ================================== Ai Message ==================================

    From our conversation, I can see that you introduced yourself as Bob. That's the name you shared with me when we began talking.

    Summary: In this conversation, I was introduced to Bob, who then asked me to write a poem about cats. I composed a poem titled "The Mystery of Cats" that captured cats' graceful movements, independent nature, and their special relationship with humans. Bob then requested a similar poem about dogs, so I wrote "The Joy of Dogs," which highlighted dogs' loyalty, enthusiasm, and loving companionship. Both poems were written in a similar style but emphasized the distinct characteristics that make each pet special.
    ```

### 체크포인트 관리하기

체크포인터가 저장한 정보를 보고 삭제할 수 있습니다.

<a id="checkpoint"></a>

#### 스레드 상태 보기

=== "Graph API"

    ```python hl_lines="3 6 10"
    config = {
        "configurable": {
            "thread_id": "1",
            # optionally provide an ID for a specific checkpoint,
            # otherwise the latest checkpoint is shown
            # "checkpoint_id": "1f029ca3-1f5b-6704-8004-820c16b69a5a"

        }
    }
    graph.get_state(config)
    ```

    ```
    StateSnapshot(
        values={'messages': [HumanMessage(content="hi! I'm bob"), AIMessage(content='Hi Bob! How are you doing today? Is there anything I can help you with?'), HumanMessage(content="what's my name?"), AIMessage(content='Your name is Bob.')]}, next=(),
        config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1f029ca3-1f5b-6704-8004-820c16b69a5a'}},
        metadata={
            'source': 'loop',
            'step': 4,
            'parents': {}
        },
        created_at='2025-05-05T16:01:24.680462+00:00',
        parent_config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1f029ca3-1790-6b0a-8003-baf965b6a38f'}},
        tasks=(),
        interrupts=()
    )
    ```

=== "체크포인터 API"

    ```python hl_lines="3 6 10"
    config = {
        "configurable": {
            "thread_id": "1",
            # optionally provide an ID for a specific checkpoint,
            # otherwise the latest checkpoint is shown
            # "checkpoint_id": "1f029ca3-1f5b-6704-8004-820c16b69a5a"

        }
    }
    checkpointer.get_tuple(config)
    ```

    ```
    CheckpointTuple(
        config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1f029ca3-1f5b-6704-8004-820c16b69a5a'}},
        checkpoint={
            'v': 3,
            'ts': '2025-05-05T16:01:24.680462+00:00',
            'id': '1f029ca3-1f5b-6704-8004-820c16b69a5a',
            'channel_versions': {'__start__': '00000000000000000000000000000005.0.5290678567601859', 'messages': '00000000000000000000000000000006.0.3205149138784782', 'branch:to:call_model': '00000000000000000000000000000006.0.14611156755133758'}, 'versions_seen': {'__input__': {}, '__start__': {'__start__': '00000000000000000000000000000004.0.5736472536395331'}, 'call_model': {'branch:to:call_model': '00000000000000000000000000000005.0.1410174088651449'}},
            'channel_values': {'messages': [HumanMessage(content="hi! I'm bob"), AIMessage(content='Hi Bob! How are you doing today? Is there anything I can help you with?'), HumanMessage(content="what's my name?"), AIMessage(content='Your name is Bob.')]},
        },
        metadata={
            'source': 'loop',
            'step': 4,
            'parents': {}
        },
        parent_config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1f029ca3-1790-6b0a-8003-baf965b6a38f'}},
        pending_writes=[]
    )
    ```

<a id="checkpoints"></a>

#### 스레드 이력 보기

=== "Graph API"

    ```python hl_lines="3 6"
    config = {
        "configurable": {
            "thread_id": "1"
        }
    }
    list(graph.get_state_history(config))
    ```

    ```
    [
        StateSnapshot(
            values={'messages': [HumanMessage(content="hi! I'm bob"), AIMessage(content='Hi Bob! How are you doing today? Is there anything I can help you with?'), HumanMessage(content="what's my name?"), AIMessage(content='Your name is Bob.')]},
            next=(),
            config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1f029ca3-1f5b-6704-8004-820c16b69a5a'}},
            metadata={'source': 'loop', 'step': 4, 'parents': {}},
            created_at='2025-05-05T16:01:24.680462+00:00',
            parent_config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1f029ca3-1790-6b0a-8003-baf965b6a38f'}},
            tasks=(),
            interrupts=()
        ),
        StateSnapshot(
            values={'messages': [HumanMessage(content="hi! I'm bob"), AIMessage(content='Hi Bob! How are you doing today? Is there anything I can help you with?'), HumanMessage(content="what's my name?")]},
            next=('call_model',),
            config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1f029ca3-1790-6b0a-8003-baf965b6a38f'}},
            metadata={'source': 'loop', 'step': 3, 'parents': {}},
            created_at='2025-05-05T16:01:23.863421+00:00',
            parent_config={...},
            tasks=(PregelTask(id='8ab4155e-6b15-b885-9ce5-bed69a2c305c', name='call_model', path=('__pregel_pull', 'call_model'), error=None, interrupts=(), state=None, result={'messages': AIMessage(content='Your name is Bob.')}),),
            interrupts=()
        ),
        StateSnapshot(
            values={'messages': [HumanMessage(content="hi! I'm bob"), AIMessage(content='Hi Bob! How are you doing today? Is there anything I can help you with?')]},
            next=('__start__',),
            config={...},
            metadata={'source': 'input', 'step': 2, 'parents': {}},
            created_at='2025-05-05T16:01:23.863173+00:00',
            parent_config={...},
            tasks=(PregelTask(id='24ba39d6-6db1-4c9b-f4c5-682aeaf38dcd', name='__start__', path=('__pregel_pull', '__start__'), error=None, interrupts=(), state=None, result={'messages': [{'role': 'user', 'content': "what's my name?"}]}),),
            interrupts=()
        ),
        StateSnapshot(
            values={'messages': [HumanMessage(content="hi! I'm bob"), AIMessage(content='Hi Bob! How are you doing today? Is there anything I can help you with?')]},
            next=(),
            config={...},
            metadata={'source': 'loop', 'step': 1, 'parents': {}},
            created_at='2025-05-05T16:01:23.862295+00:00',
            parent_config={...},
            tasks=(),
            interrupts=()
        ),
        StateSnapshot(
            values={'messages': [HumanMessage(content="hi! I'm bob")]},
            next=('call_model',),
            config={...},
            metadata={'source': 'loop', 'step': 0, 'parents': {}},
            created_at='2025-05-05T16:01:22.278960+00:00',
            parent_config={...},
            tasks=(PregelTask(id='8cbd75e0-3720-b056-04f7-71ac805140a0', name='call_model', path=('__pregel_pull', 'call_model'), error=None, interrupts=(), state=None, result={'messages': AIMessage(content='Hi Bob! How are you doing today? Is there anything I can help you with?')}),),
            interrupts=()
        ),
        StateSnapshot(
            values={'messages': []},
            next=('__start__',),
            config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1f029ca3-0870-6ce2-bfff-1f3f14c3e565'}},
            metadata={'source': 'input', 'step': -1, 'parents': {}},
            created_at='2025-05-05T16:01:22.277497+00:00',
            parent_config=None,
            tasks=(PregelTask(id='d458367b-8265-812c-18e2-33001d199ce6', name='__start__', path=('__pregel_pull', '__start__'), error=None, interrupts=(), state=None, result={'messages': [{'role': 'user', 'content': "hi! I'm bob"}]}),),
            interrupts=()
        )
    ]
    ```

=== "체크포인터 API"

    ```python hl_lines="3 6"
    config = {
        "configurable": {
            "thread_id": "1"
        }
    }
    list(checkpointer.list(config))
    ```

    ```
    [
        CheckpointTuple(
            config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1f029ca3-1f5b-6704-8004-820c16b69a5a'}},
            checkpoint={
                'v': 3,
                'ts': '2025-05-05T16:01:24.680462+00:00',
                'id': '1f029ca3-1f5b-6704-8004-820c16b69a5a',
                'channel_versions': {'__start__': '00000000000000000000000000000005.0.5290678567601859', 'messages': '00000000000000000000000000000006.0.3205149138784782', 'branch:to:call_model': '00000000000000000000000000000006.0.14611156755133758'},
                'versions_seen': {'__input__': {}, '__start__': {'__start__': '00000000000000000000000000000004.0.5736472536395331'}, 'call_model': {'branch:to:call_model': '00000000000000000000000000000005.0.1410174088651449'}},
                'channel_values': {'messages': [HumanMessage(content="hi! I'm bob"), AIMessage(content='Hi Bob! How are you doing today? Is there anything I can help you with?'), HumanMessage(content="what's my name?"), AIMessage(content='Your name is Bob.')]},
            },
            metadata={'source': 'loop', 'step': 4, 'parents': {}},
            parent_config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1f029ca3-1790-6b0a-8003-baf965b6a38f'}},
            pending_writes=[]
        ),
        CheckpointTuple(
            config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1f029ca3-1790-6b0a-8003-baf965b6a38f'}},
            checkpoint={
                'v': 3,
                'ts': '2025-05-05T16:01:23.863421+00:00',
                'id': '1f029ca3-1790-6b0a-8003-baf965b6a38f',
                'channel_versions': {'__start__': '00000000000000000000000000000005.0.5290678567601859', 'messages': '00000000000000000000000000000006.0.3205149138784782', 'branch:to:call_model': '00000000000000000000000000000006.0.14611156755133758'},
                'versions_seen': {'__input__': {}, '__start__': {'__start__': '00000000000000000000000000000004.0.5736472536395331'}, 'call_model': {'branch:to:call_model': '00000000000000000000000000000005.0.1410174088651449'}},
                'channel_values': {'messages': [HumanMessage(content="hi! I'm bob"), AIMessage(content='Hi Bob! How are you doing today? Is there anything I can help you with?'), HumanMessage(content="what's my name?")], 'branch:to:call_model': None}
            },
            metadata={'source': 'loop', 'step': 3, 'parents': {}},
            parent_config={...},
            pending_writes=[('8ab4155e-6b15-b885-9ce5-bed69a2c305c', 'messages', AIMessage(content='Your name is Bob.'))]
        ),
        CheckpointTuple(
            config={...},
            checkpoint={
                'v': 3,
                'ts': '2025-05-05T16:01:23.863173+00:00',
                'id': '1f029ca3-1790-616e-8002-9e021694a0cd',
                'channel_versions': {'__start__': '00000000000000000000000000000004.0.5736472536395331', 'messages': '00000000000000000000000000000003.0.7056767754077798', 'branch:to:call_model': '00000000000000000000000000000003.0.22059023329132854'},
                'versions_seen': {'__input__': {}, '__start__': {'__start__': '00000000000000000000000000000001.0.7040775356287469'}, 'call_model': {'branch:to:call_model': '00000000000000000000000000000002.0.9300422176788571'}},
                'channel_values': {'__start__': {'messages': [{'role': 'user', 'content': "what's my name?"}]}, 'messages': [HumanMessage(content="hi! I'm bob"), AIMessage(content='Hi Bob! How are you doing today? Is there anything I can help you with?')]}
            },
            metadata={'source': 'input', 'step': 2, 'parents': {}},
            parent_config={...},
            pending_writes=[('24ba39d6-6db1-4c9b-f4c5-682aeaf38dcd', 'messages', [{'role': 'user', 'content': "what's my name?"}]), ('24ba39d6-6db1-4c9b-f4c5-682aeaf38dcd', 'branch:to:call_model', None)]
        ),
        CheckpointTuple(
            config={...},
            checkpoint={
                'v': 3,
                'ts': '2025-05-05T16:01:23.862295+00:00',
                'id': '1f029ca3-178d-6f54-8001-d7b180db0c89',
                'channel_versions': {'__start__': '00000000000000000000000000000002.0.18673090920108737', 'messages': '00000000000000000000000000000003.0.7056767754077798', 'branch:to:call_model': '00000000000000000000000000000003.0.22059023329132854'},
                'versions_seen': {'__input__': {}, '__start__': {'__start__': '00000000000000000000000000000001.0.7040775356287469'}, 'call_model': {'branch:to:call_model': '00000000000000000000000000000002.0.9300422176788571'}},
                'channel_values': {'messages': [HumanMessage(content="hi! I'm bob"), AIMessage(content='Hi Bob! How are you doing today? Is there anything I can help you with?')]}
            },
            metadata={'source': 'loop', 'step': 1, 'parents': {}},
            parent_config={...},
            pending_writes=[]
        ),
        CheckpointTuple(
            config={...},
            checkpoint={
                'v': 3,
                'ts': '2025-05-05T16:01:22.278960+00:00',
                'id': '1f029ca3-0874-6612-8000-339f2abc83b1',
                'channel_versions': {'__start__': '00000000000000000000000000000002.0.18673090920108737', 'messages': '00000000000000000000000000000002.0.30296526818059655', 'branch:to:call_model': '00000000000000000000000000000002.0.9300422176788571'},
                'versions_seen': {'__input__': {}, '__start__': {'__start__': '00000000000000000000000000000001.0.7040775356287469'}},
                'channel_values': {'messages': [HumanMessage(content="hi! I'm bob")], 'branch:to:call_model': None}
            },
            metadata={'source': 'loop', 'step': 0, 'parents': {}},
            parent_config={...},
            pending_writes=[('8cbd75e0-3720-b056-04f7-71ac805140a0', 'messages', AIMessage(content='Hi Bob! How are you doing today? Is there anything I can help you with?'))]
        ),
        CheckpointTuple(
            config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1f029ca3-0870-6ce2-bfff-1f3f14c3e565'}},
            checkpoint={
                'v': 3,
                'ts': '2025-05-05T16:01:22.277497+00:00',
                'id': '1f029ca3-0870-6ce2-bfff-1f3f14c3e565',
                'channel_versions': {'__start__': '00000000000000000000000000000001.0.7040775356287469'},
                'versions_seen': {'__input__': {}},
                'channel_values': {'__start__': {'messages': [{'role': 'user', 'content': "hi! I'm bob"}]}}
            },
            metadata={'source': 'input', 'step': -1, 'parents': {}},
            parent_config=None,
            pending_writes=[('d458367b-8265-812c-18e2-33001d199ce6', 'messages', [{'role': 'user', 'content': "hi! I'm bob"}]), ('d458367b-8265-812c-18e2-33001d199ce6', 'branch:to:call_model', None)]
        )
    ]
    ```

#### 스레드의 모든 체크포인트 삭제하기

```python
thread_id = "1"
checkpointer.delete_thread(thread_id)
```

## 데이터베이스 관리

단기 메모리나 장기 메모리를 저장하기 위해 데이터베이스 기반 지속성 구현(Postgres, Redis, Oracle 등)을 사용한다면, 데이터베이스와 함께 사용하기 전에 마이그레이션을 실행해 필요한 스키마를 설정해야 합니다.

관례상 대부분의 데이터베이스별 라이브러리는 필요한 마이그레이션을 실행하는 `setup()` 메서드를 체크포인터나 스토어 인스턴스에 정의합니다. 하지만 사용하는 [`BaseCheckpointSaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.base.BaseCheckpointSaver)나 [`BaseStore`](https://reference.langchain.com/python/langchain-core/stores/BaseStore) 구현에서 정확한 메서드 이름과 사용법을 확인하세요.

마이그레이션은 전용 배포 단계로 실행하는 것을 권장하며, 서버 시작 과정의 일부로 실행되도록 할 수도 있습니다.
