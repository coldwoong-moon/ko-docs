<!-- 원문: https://docs.langchain.com/oss/python/langchain/long-term-memory | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 장기 메모리

LangChain 에이전트에 장기 메모리를 추가해 대화와 세션에 걸쳐 데이터를 저장하고 회상하기

장기 메모리를 사용하면 에이전트가 여러 대화와 세션에 걸쳐 정보를 저장하고 회상할 수 있습니다.
단일 스레드로 범위가 한정되는 [단기 메모리](short-term-memory.md)와 달리, 장기 메모리는 스레드에 걸쳐 유지되며 언제든지 회상할 수 있습니다.

장기 메모리는 데이터를 네임스페이스와 키로 구성된 JSON 문서로 저장하는 [LangGraph 스토어](https://docs.langchain.com/oss/python/langgraph/stores) 위에 만들어졌습니다.

## 사용법

에이전트에 장기 메모리를 추가하려면 스토어를 만들어 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)에 전달합니다.

=== "InMemoryStore"

    ```python
    from langchain.agents import create_agent
    from langchain_core.runnables import Runnable
    from langgraph.store.memory import InMemoryStore

    # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production use.
    store = InMemoryStore()

    agent: Runnable = create_agent(
        "claude-sonnet-4-6",
        tools=[],
        store=store,
    )
    ```

=== "PostgreSQL"

    === "pip"

        ```bash
        pip install -U langgraph-checkpoint-postgres "psycopg[binary]"
        ```

    === "uv"

        ```bash
        uv add langgraph-checkpoint-postgres "psycopg[binary]"
        ```

    !!! note

        기본적으로 `langgraph-checkpoint-postgres`는 엑스트라 없이 `psycopg`(Psycopg 3)를 설치합니다. 위 설치 명령은 대부분의 사용자에게 권장되는 `psycopg[binary]`를 추가합니다. 다른 옵션은 [Psycopg 설치 문서](https://www.psycopg.org/psycopg3/docs/basic/install.html)를 참고하세요.

    ```python
    from langchain.agents import create_agent
    from langchain_core.runnables import Runnable
    from langgraph.store.postgres import PostgresStore  # type: ignore[import-not-found]

    DB_URI = "postgresql://postgres:postgres@localhost:5432/postgres?sslmode=disable"

    with PostgresStore.from_conn_string(DB_URI) as store:
        store.setup()
        agent: Runnable = create_agent(
            "claude-sonnet-4-6",
            tools=[],
            store=store,
        )
    ```

!!! note

    Redis와 MongoDB를 포함한 다른 스토어 백엔드는 [스토어 통합](https://docs.langchain.com/oss/python/integrations/long-term-memory) 목록을 참고하세요. MongoDB 단계별 안내는 [MongoDB를 사용한 장기 메모리](https://docs.langchain.com/oss/python/integrations/memory/mongodb-long-term-memory)를 참고하세요.

그러면 도구가 `runtime.store` 매개변수를 사용해 스토어에서 읽고 쓸 수 있습니다. 예제는 [도구에서 장기 메모리 읽기](#read-long-term-memory-in-tools)와 [도구에서 장기 메모리 쓰기](#write-long-term-memory-from-tools)를 참고하세요.

!!! tip

    메모리 타입(의미, 일화, 절차)과 메모리 쓰기 전략에 대해 더 깊이 알아보려면 [메모리 개념 안내서](concepts/memory.md#long-term-memory)를 참고하세요.

## 메모리 저장소

LangGraph는 장기 메모리를 [스토어](https://docs.langchain.com/oss/python/langgraph/stores)에 JSON 문서로 저장합니다.

각 메모리는 (폴더와 비슷한) 사용자 지정 `namespace`와 (파일 이름과 같은) 고유한 `key` 아래에 구성됩니다. 네임스페이스에는 정보를 쉽게 정리할 수 있도록 사용자 ID, 조직 ID, 기타 레이블을 포함하는 경우가 많습니다.

이 구조로 메모리를 계층적으로 구성할 수 있습니다. 네임스페이스에 걸친 검색은 콘텐츠 필터를 통해 지원됩니다.

=== "InMemoryStore"

    ```python
    from collections.abc import Sequence

    from langgraph.store.base import IndexConfig
    from langgraph.store.memory import InMemoryStore

    def embed(texts: Sequence[str]) -> list[list[float]]:
        # Replace with an actual embedding function or LangChain embeddings object
        return [[1.0, 2.0] for _ in texts]

    # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production use.
    store = InMemoryStore(index=IndexConfig(embed=embed, dims=2))
    user_id = "my-user"
    application_context = "chitchat"
    namespace = (user_id, application_context)
    store.put(
        namespace,
        "a-memory",
        {
            "rules": [
                "User likes short, direct language",
                "User only speaks English & python",
            ],
            "my-key": "my-value",
        },
    )
    # get the "memory" by ID
    item = store.get(namespace, "a-memory")
    # search for "memories" within this namespace, filtering on content equivalence, sorted by vector similarity
    items = store.search(
        namespace, filter={"my-key": "my-value"}, query="language preferences"
    )
    ```

=== "PostgreSQL"

    ```python
    from collections.abc import Sequence

    from langgraph.store.base import IndexConfig
    from langgraph.store.postgres import PostgresStore  # type: ignore[import-not-found]

    def embed(texts: Sequence[str]) -> list[list[float]]:
        # Replace with an actual embedding function or LangChain embeddings object
        return [[1.0, 2.0] for _ in texts]

    DB_URI = "postgresql://postgres:postgres@localhost:5432/postgres?sslmode=disable"

    with PostgresStore.from_conn_string(
        DB_URI,
        index=IndexConfig(embed=embed, dims=2),  # type: ignore[arg-type]
    ) as store:
        store.setup()
        user_id = "my-user"
        application_context = "chitchat"
        namespace = (user_id, application_context)
        store.put(
            namespace,
            "a-memory",
            {
                "rules": [
                    "User likes short, direct language",
                    "User only speaks English & python",
                ],
                "my-key": "my-value",
            },
        )
        item = store.get(namespace, "a-memory")
        items = store.search(
            namespace, filter={"my-key": "my-value"}, query="language preferences"
        )
    ```

메모리 스토어에 대한 자세한 내용은 [지속성](https://docs.langchain.com/oss/python/langgraph/stores) 안내서를 참고하세요.

## 도구에서 장기 메모리 읽기

=== "InMemoryStore"

    === "Google"

        ```python
        from dataclasses import dataclass

        from langchain.agents import create_agent
        from langchain.tools import ToolRuntime, tool
        from langchain_core.runnables import Runnable
        from langgraph.store.memory import InMemoryStore

        @dataclass
        class Context:
            user_id: str

        # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production.
        store = InMemoryStore()

        # Write sample data to the store using the put method
        store.put(
            (
                "users",
            ),  # Namespace to group related data together (users namespace for user data)
            "user_123",  # Key within the namespace (user ID as key)
            {
                "name": "John Smith",
                "language": "English",
            },  # Data to store for the given user
        )

        @tool
        def get_user_info(runtime: ToolRuntime[Context]) -> str:
            """Look up user info."""
            # Access the store - same as that provided to `create_agent`
            assert runtime.store is not None
            user_id = runtime.context.user_id
            # Retrieve data from store - returns StoreValue object with value and metadata
            user_info = runtime.store.get(("users",), user_id)
            return str(user_info.value) if user_info else "Unknown user"

        agent: Runnable = create_agent(
            model="google_genai:gemini-4-hydrogen",
            tools=[get_user_info],
            # Pass store to agent - enables agent to access store when running tools
            store=store,
            context_schema=Context,
        )

        # Run the agent
        agent.invoke(
            {"messages": [{"role": "user", "content": "look up user information"}]},
            context=Context(user_id="user_123"),
        )
        ```

    === "OpenAI"

        ```python
        from dataclasses import dataclass

        from langchain.agents import create_agent
        from langchain.tools import ToolRuntime, tool
        from langchain_core.runnables import Runnable
        from langgraph.store.memory import InMemoryStore

        @dataclass
        class Context:
            user_id: str

        # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production.
        store = InMemoryStore()

        # Write sample data to the store using the put method
        store.put(
            (
                "users",
            ),  # Namespace to group related data together (users namespace for user data)
            "user_123",  # Key within the namespace (user ID as key)
            {
                "name": "John Smith",
                "language": "English",
            },  # Data to store for the given user
        )

        @tool
        def get_user_info(runtime: ToolRuntime[Context]) -> str:
            """Look up user info."""
            # Access the store - same as that provided to `create_agent`
            assert runtime.store is not None
            user_id = runtime.context.user_id
            # Retrieve data from store - returns StoreValue object with value and metadata
            user_info = runtime.store.get(("users",), user_id)
            return str(user_info.value) if user_info else "Unknown user"

        agent: Runnable = create_agent(
            model="openai:gpt-6.1-sol",
            tools=[get_user_info],
            # Pass store to agent - enables agent to access store when running tools
            store=store,
            context_schema=Context,
        )

        # Run the agent
        agent.invoke(
            {"messages": [{"role": "user", "content": "look up user information"}]},
            context=Context(user_id="user_123"),
        )
        ```

    === "Anthropic"

        ```python
        from dataclasses import dataclass

        from langchain.agents import create_agent
        from langchain.tools import ToolRuntime, tool
        from langchain_core.runnables import Runnable
        from langgraph.store.memory import InMemoryStore

        @dataclass
        class Context:
            user_id: str

        # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production.
        store = InMemoryStore()

        # Write sample data to the store using the put method
        store.put(
            (
                "users",
            ),  # Namespace to group related data together (users namespace for user data)
            "user_123",  # Key within the namespace (user ID as key)
            {
                "name": "John Smith",
                "language": "English",
            },  # Data to store for the given user
        )

        @tool
        def get_user_info(runtime: ToolRuntime[Context]) -> str:
            """Look up user info."""
            # Access the store - same as that provided to `create_agent`
            assert runtime.store is not None
            user_id = runtime.context.user_id
            # Retrieve data from store - returns StoreValue object with value and metadata
            user_info = runtime.store.get(("users",), user_id)
            return str(user_info.value) if user_info else "Unknown user"

        agent: Runnable = create_agent(
            model="anthropic:claude-sonnet-5",
            tools=[get_user_info],
            # Pass store to agent - enables agent to access store when running tools
            store=store,
            context_schema=Context,
        )

        # Run the agent
        agent.invoke(
            {"messages": [{"role": "user", "content": "look up user information"}]},
            context=Context(user_id="user_123"),
        )
        ```

    === "OpenRouter"

        ```python
        from dataclasses import dataclass

        from langchain.agents import create_agent
        from langchain.tools import ToolRuntime, tool
        from langchain_core.runnables import Runnable
        from langgraph.store.memory import InMemoryStore

        @dataclass
        class Context:
            user_id: str

        # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production.
        store = InMemoryStore()

        # Write sample data to the store using the put method
        store.put(
            (
                "users",
            ),  # Namespace to group related data together (users namespace for user data)
            "user_123",  # Key within the namespace (user ID as key)
            {
                "name": "John Smith",
                "language": "English",
            },  # Data to store for the given user
        )

        @tool
        def get_user_info(runtime: ToolRuntime[Context]) -> str:
            """Look up user info."""
            # Access the store - same as that provided to `create_agent`
            assert runtime.store is not None
            user_id = runtime.context.user_id
            # Retrieve data from store - returns StoreValue object with value and metadata
            user_info = runtime.store.get(("users",), user_id)
            return str(user_info.value) if user_info else "Unknown user"

        agent: Runnable = create_agent(
            model="openrouter:z-ai/glm-5.2",
            tools=[get_user_info],
            # Pass store to agent - enables agent to access store when running tools
            store=store,
            context_schema=Context,
        )

        # Run the agent
        agent.invoke(
            {"messages": [{"role": "user", "content": "look up user information"}]},
            context=Context(user_id="user_123"),
        )
        ```

    === "Fireworks"

        ```python
        from dataclasses import dataclass

        from langchain.agents import create_agent
        from langchain.tools import ToolRuntime, tool
        from langchain_core.runnables import Runnable
        from langgraph.store.memory import InMemoryStore

        @dataclass
        class Context:
            user_id: str

        # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production.
        store = InMemoryStore()

        # Write sample data to the store using the put method
        store.put(
            (
                "users",
            ),  # Namespace to group related data together (users namespace for user data)
            "user_123",  # Key within the namespace (user ID as key)
            {
                "name": "John Smith",
                "language": "English",
            },  # Data to store for the given user
        )

        @tool
        def get_user_info(runtime: ToolRuntime[Context]) -> str:
            """Look up user info."""
            # Access the store - same as that provided to `create_agent`
            assert runtime.store is not None
            user_id = runtime.context.user_id
            # Retrieve data from store - returns StoreValue object with value and metadata
            user_info = runtime.store.get(("users",), user_id)
            return str(user_info.value) if user_info else "Unknown user"

        agent: Runnable = create_agent(
            model="fireworks:accounts/fireworks/models/glm-5p2",
            tools=[get_user_info],
            # Pass store to agent - enables agent to access store when running tools
            store=store,
            context_schema=Context,
        )

        # Run the agent
        agent.invoke(
            {"messages": [{"role": "user", "content": "look up user information"}]},
            context=Context(user_id="user_123"),
        )
        ```

    === "Baseten"

        ```python
        from dataclasses import dataclass

        from langchain.agents import create_agent
        from langchain.tools import ToolRuntime, tool
        from langchain_core.runnables import Runnable
        from langgraph.store.memory import InMemoryStore

        @dataclass
        class Context:
            user_id: str

        # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production.
        store = InMemoryStore()

        # Write sample data to the store using the put method
        store.put(
            (
                "users",
            ),  # Namespace to group related data together (users namespace for user data)
            "user_123",  # Key within the namespace (user ID as key)
            {
                "name": "John Smith",
                "language": "English",
            },  # Data to store for the given user
        )

        @tool
        def get_user_info(runtime: ToolRuntime[Context]) -> str:
            """Look up user info."""
            # Access the store - same as that provided to `create_agent`
            assert runtime.store is not None
            user_id = runtime.context.user_id
            # Retrieve data from store - returns StoreValue object with value and metadata
            user_info = runtime.store.get(("users",), user_id)
            return str(user_info.value) if user_info else "Unknown user"

        agent: Runnable = create_agent(
            model="baseten:zai-org/GLM-5.2",
            tools=[get_user_info],
            # Pass store to agent - enables agent to access store when running tools
            store=store,
            context_schema=Context,
        )

        # Run the agent
        agent.invoke(
            {"messages": [{"role": "user", "content": "look up user information"}]},
            context=Context(user_id="user_123"),
        )
        ```

    === "Ollama"

        ```python
        from dataclasses import dataclass

        from langchain.agents import create_agent
        from langchain.tools import ToolRuntime, tool
        from langchain_core.runnables import Runnable
        from langgraph.store.memory import InMemoryStore

        @dataclass
        class Context:
            user_id: str

        # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production.
        store = InMemoryStore()

        # Write sample data to the store using the put method
        store.put(
            (
                "users",
            ),  # Namespace to group related data together (users namespace for user data)
            "user_123",  # Key within the namespace (user ID as key)
            {
                "name": "John Smith",
                "language": "English",
            },  # Data to store for the given user
        )

        @tool
        def get_user_info(runtime: ToolRuntime[Context]) -> str:
            """Look up user info."""
            # Access the store - same as that provided to `create_agent`
            assert runtime.store is not None
            user_id = runtime.context.user_id
            # Retrieve data from store - returns StoreValue object with value and metadata
            user_info = runtime.store.get(("users",), user_id)
            return str(user_info.value) if user_info else "Unknown user"

        agent: Runnable = create_agent(
            model="ollama:north-mini-code-1.0",
            tools=[get_user_info],
            # Pass store to agent - enables agent to access store when running tools
            store=store,
            context_schema=Context,
        )

        # Run the agent
        agent.invoke(
            {"messages": [{"role": "user", "content": "look up user information"}]},
            context=Context(user_id="user_123"),
        )
        ```

    === "Vercel AI Gateway"

        ```python
        import os

        from langchain_openai import ChatOpenAI
        from dataclasses import dataclass

        from langchain.agents import create_agent
        from langchain.tools import ToolRuntime, tool
        from langchain_core.runnables import Runnable
        from langgraph.store.memory import InMemoryStore

        gateway_model = ChatOpenAI(
            model="anthropic/claude-sonnet-5",
            base_url="https://ai-gateway.vercel.sh/v1",
            api_key=os.environ["AI_GATEWAY_API_KEY"],
        )

        @dataclass
        class Context:
            user_id: str

        # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production.
        store = InMemoryStore()

        # Write sample data to the store using the put method
        store.put(
            (
                "users",
            ),  # Namespace to group related data together (users namespace for user data)
            "user_123",  # Key within the namespace (user ID as key)
            {
                "name": "John Smith",
                "language": "English",
            },  # Data to store for the given user
        )

        @tool
        def get_user_info(runtime: ToolRuntime[Context]) -> str:
            """Look up user info."""
            # Access the store - same as that provided to `create_agent`
            assert runtime.store is not None
            user_id = runtime.context.user_id
            # Retrieve data from store - returns StoreValue object with value and metadata
            user_info = runtime.store.get(("users",), user_id)
            return str(user_info.value) if user_info else "Unknown user"

        agent: Runnable = create_agent(
            model=gateway_model,
            tools=[get_user_info],
            # Pass store to agent - enables agent to access store when running tools
            store=store,
            context_schema=Context,
        )

        # Run the agent
        agent.invoke(
            {"messages": [{"role": "user", "content": "look up user information"}]},
            context=Context(user_id="user_123"),
        )
        ```

    - **[예제 트레이스 보기](https://smith.langchain.com/public/bb07b806-5c4d-4aa8-9840-5e612dc68267/r)**

        이 예제의 공개 LangSmith 실행을 엽니다.

=== "PostgreSQL"

    ```python
    from dataclasses import dataclass

    from langchain.agents import create_agent
    from langchain.tools import ToolRuntime, tool
    from langchain_core.runnables import Runnable
    from langgraph.store.postgres import PostgresStore  # type: ignore[import-not-found]

    @dataclass
    class Context:
        user_id: str

    DB_URI = "postgresql://postgres:postgres@localhost:5432/postgres?sslmode=disable"

    with PostgresStore.from_conn_string(DB_URI) as store:
        store.setup()
        store.put(("users",), "user_123", {"name": "John Smith", "language": "English"})

        @tool
        def get_user_info(runtime: ToolRuntime[Context]) -> str:
            """Look up user info."""
            assert runtime.store is not None
            user_info = runtime.store.get(("users",), runtime.context.user_id)
            return str(user_info.value) if user_info else "Unknown user"

        agent: Runnable = create_agent(
            "claude-sonnet-4-6",
            tools=[get_user_info],
            store=store,
            context_schema=Context,
        )

        result = agent.invoke(
            {"messages": [{"role": "user", "content": "look up user information"}]},
            context=Context(user_id="user_123"),
        )
    ```

    - **[예제 트레이스 보기](https://smith.langchain.com/public/2b77e9a4-0acc-4d83-a665-5427149bf969/r)**

        이 예제의 공개 LangSmith 실행을 엽니다.

<a id="write-long-term"></a>

## 도구에서 장기 메모리 쓰기

=== "InMemoryStore"

    === "Google"

        ```python
        from dataclasses import dataclass

        from langchain.agents import create_agent
        from langchain.tools import ToolRuntime, tool
        from langchain_core.runnables import Runnable
        from langgraph.store.memory import InMemoryStore
        from typing_extensions import TypedDict

        # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production.
        store = InMemoryStore()

        @dataclass
        class Context:
            user_id: str

        # TypedDict defines the structure of user information for the LLM
        class UserInfo(TypedDict):
            name: str

        # Tool that allows agent to update user information (useful for chat applications)
        @tool
        def save_user_info(user_info: UserInfo, runtime: ToolRuntime[Context]) -> str:
            """Save user info."""
            # Access the store - same as that provided to `create_agent`
            assert runtime.store is not None
            store = runtime.store
            user_id = runtime.context.user_id
            # Store data in the store (namespace, key, data)
            store.put(("users",), user_id, dict(user_info))
            return "Successfully saved user info."

        agent: Runnable = create_agent(
            model="google_genai:gemini-4-hydrogen",
            tools=[save_user_info],
            store=store,
            context_schema=Context,
        )

        # Run the agent
        agent.invoke(
            {"messages": [{"role": "user", "content": "My name is John Smith"}]},
            # user_id passed in context to identify whose information is being updated
            context=Context(user_id="user_123"),
        )

        # You can access the store directly to get the value
        item = store.get(("users",), "user_123")
        ```

    === "OpenAI"

        ```python
        from dataclasses import dataclass

        from langchain.agents import create_agent
        from langchain.tools import ToolRuntime, tool
        from langchain_core.runnables import Runnable
        from langgraph.store.memory import InMemoryStore
        from typing_extensions import TypedDict

        # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production.
        store = InMemoryStore()

        @dataclass
        class Context:
            user_id: str

        # TypedDict defines the structure of user information for the LLM
        class UserInfo(TypedDict):
            name: str

        # Tool that allows agent to update user information (useful for chat applications)
        @tool
        def save_user_info(user_info: UserInfo, runtime: ToolRuntime[Context]) -> str:
            """Save user info."""
            # Access the store - same as that provided to `create_agent`
            assert runtime.store is not None
            store = runtime.store
            user_id = runtime.context.user_id
            # Store data in the store (namespace, key, data)
            store.put(("users",), user_id, dict(user_info))
            return "Successfully saved user info."

        agent: Runnable = create_agent(
            model="openai:gpt-6.1-sol",
            tools=[save_user_info],
            store=store,
            context_schema=Context,
        )

        # Run the agent
        agent.invoke(
            {"messages": [{"role": "user", "content": "My name is John Smith"}]},
            # user_id passed in context to identify whose information is being updated
            context=Context(user_id="user_123"),
        )

        # You can access the store directly to get the value
        item = store.get(("users",), "user_123")
        ```

    === "Anthropic"

        ```python
        from dataclasses import dataclass

        from langchain.agents import create_agent
        from langchain.tools import ToolRuntime, tool
        from langchain_core.runnables import Runnable
        from langgraph.store.memory import InMemoryStore
        from typing_extensions import TypedDict

        # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production.
        store = InMemoryStore()

        @dataclass
        class Context:
            user_id: str

        # TypedDict defines the structure of user information for the LLM
        class UserInfo(TypedDict):
            name: str

        # Tool that allows agent to update user information (useful for chat applications)
        @tool
        def save_user_info(user_info: UserInfo, runtime: ToolRuntime[Context]) -> str:
            """Save user info."""
            # Access the store - same as that provided to `create_agent`
            assert runtime.store is not None
            store = runtime.store
            user_id = runtime.context.user_id
            # Store data in the store (namespace, key, data)
            store.put(("users",), user_id, dict(user_info))
            return "Successfully saved user info."

        agent: Runnable = create_agent(
            model="anthropic:claude-sonnet-5",
            tools=[save_user_info],
            store=store,
            context_schema=Context,
        )

        # Run the agent
        agent.invoke(
            {"messages": [{"role": "user", "content": "My name is John Smith"}]},
            # user_id passed in context to identify whose information is being updated
            context=Context(user_id="user_123"),
        )

        # You can access the store directly to get the value
        item = store.get(("users",), "user_123")
        ```

    === "OpenRouter"

        ```python
        from dataclasses import dataclass

        from langchain.agents import create_agent
        from langchain.tools import ToolRuntime, tool
        from langchain_core.runnables import Runnable
        from langgraph.store.memory import InMemoryStore
        from typing_extensions import TypedDict

        # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production.
        store = InMemoryStore()

        @dataclass
        class Context:
            user_id: str

        # TypedDict defines the structure of user information for the LLM
        class UserInfo(TypedDict):
            name: str

        # Tool that allows agent to update user information (useful for chat applications)
        @tool
        def save_user_info(user_info: UserInfo, runtime: ToolRuntime[Context]) -> str:
            """Save user info."""
            # Access the store - same as that provided to `create_agent`
            assert runtime.store is not None
            store = runtime.store
            user_id = runtime.context.user_id
            # Store data in the store (namespace, key, data)
            store.put(("users",), user_id, dict(user_info))
            return "Successfully saved user info."

        agent: Runnable = create_agent(
            model="openrouter:z-ai/glm-5.2",
            tools=[save_user_info],
            store=store,
            context_schema=Context,
        )

        # Run the agent
        agent.invoke(
            {"messages": [{"role": "user", "content": "My name is John Smith"}]},
            # user_id passed in context to identify whose information is being updated
            context=Context(user_id="user_123"),
        )

        # You can access the store directly to get the value
        item = store.get(("users",), "user_123")
        ```

    === "Fireworks"

        ```python
        from dataclasses import dataclass

        from langchain.agents import create_agent
        from langchain.tools import ToolRuntime, tool
        from langchain_core.runnables import Runnable
        from langgraph.store.memory import InMemoryStore
        from typing_extensions import TypedDict

        # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production.
        store = InMemoryStore()

        @dataclass
        class Context:
            user_id: str

        # TypedDict defines the structure of user information for the LLM
        class UserInfo(TypedDict):
            name: str

        # Tool that allows agent to update user information (useful for chat applications)
        @tool
        def save_user_info(user_info: UserInfo, runtime: ToolRuntime[Context]) -> str:
            """Save user info."""
            # Access the store - same as that provided to `create_agent`
            assert runtime.store is not None
            store = runtime.store
            user_id = runtime.context.user_id
            # Store data in the store (namespace, key, data)
            store.put(("users",), user_id, dict(user_info))
            return "Successfully saved user info."

        agent: Runnable = create_agent(
            model="fireworks:accounts/fireworks/models/glm-5p2",
            tools=[save_user_info],
            store=store,
            context_schema=Context,
        )

        # Run the agent
        agent.invoke(
            {"messages": [{"role": "user", "content": "My name is John Smith"}]},
            # user_id passed in context to identify whose information is being updated
            context=Context(user_id="user_123"),
        )

        # You can access the store directly to get the value
        item = store.get(("users",), "user_123")
        ```

    === "Baseten"

        ```python
        from dataclasses import dataclass

        from langchain.agents import create_agent
        from langchain.tools import ToolRuntime, tool
        from langchain_core.runnables import Runnable
        from langgraph.store.memory import InMemoryStore
        from typing_extensions import TypedDict

        # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production.
        store = InMemoryStore()

        @dataclass
        class Context:
            user_id: str

        # TypedDict defines the structure of user information for the LLM
        class UserInfo(TypedDict):
            name: str

        # Tool that allows agent to update user information (useful for chat applications)
        @tool
        def save_user_info(user_info: UserInfo, runtime: ToolRuntime[Context]) -> str:
            """Save user info."""
            # Access the store - same as that provided to `create_agent`
            assert runtime.store is not None
            store = runtime.store
            user_id = runtime.context.user_id
            # Store data in the store (namespace, key, data)
            store.put(("users",), user_id, dict(user_info))
            return "Successfully saved user info."

        agent: Runnable = create_agent(
            model="baseten:zai-org/GLM-5.2",
            tools=[save_user_info],
            store=store,
            context_schema=Context,
        )

        # Run the agent
        agent.invoke(
            {"messages": [{"role": "user", "content": "My name is John Smith"}]},
            # user_id passed in context to identify whose information is being updated
            context=Context(user_id="user_123"),
        )

        # You can access the store directly to get the value
        item = store.get(("users",), "user_123")
        ```

    === "Ollama"

        ```python
        from dataclasses import dataclass

        from langchain.agents import create_agent
        from langchain.tools import ToolRuntime, tool
        from langchain_core.runnables import Runnable
        from langgraph.store.memory import InMemoryStore
        from typing_extensions import TypedDict

        # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production.
        store = InMemoryStore()

        @dataclass
        class Context:
            user_id: str

        # TypedDict defines the structure of user information for the LLM
        class UserInfo(TypedDict):
            name: str

        # Tool that allows agent to update user information (useful for chat applications)
        @tool
        def save_user_info(user_info: UserInfo, runtime: ToolRuntime[Context]) -> str:
            """Save user info."""
            # Access the store - same as that provided to `create_agent`
            assert runtime.store is not None
            store = runtime.store
            user_id = runtime.context.user_id
            # Store data in the store (namespace, key, data)
            store.put(("users",), user_id, dict(user_info))
            return "Successfully saved user info."

        agent: Runnable = create_agent(
            model="ollama:north-mini-code-1.0",
            tools=[save_user_info],
            store=store,
            context_schema=Context,
        )

        # Run the agent
        agent.invoke(
            {"messages": [{"role": "user", "content": "My name is John Smith"}]},
            # user_id passed in context to identify whose information is being updated
            context=Context(user_id="user_123"),
        )

        # You can access the store directly to get the value
        item = store.get(("users",), "user_123")
        ```

    === "Vercel AI Gateway"

        ```python
        import os

        from langchain_openai import ChatOpenAI
        from dataclasses import dataclass

        from langchain.agents import create_agent
        from langchain.tools import ToolRuntime, tool
        from langchain_core.runnables import Runnable
        from langgraph.store.memory import InMemoryStore
        from typing_extensions import TypedDict

        gateway_model = ChatOpenAI(
            model="anthropic/claude-sonnet-5",
            base_url="https://ai-gateway.vercel.sh/v1",
            api_key=os.environ["AI_GATEWAY_API_KEY"],
        )

        # InMemoryStore saves data to an in-memory dictionary. Use a DB-backed store in production.
        store = InMemoryStore()

        @dataclass
        class Context:
            user_id: str

        # TypedDict defines the structure of user information for the LLM
        class UserInfo(TypedDict):
            name: str

        # Tool that allows agent to update user information (useful for chat applications)
        @tool
        def save_user_info(user_info: UserInfo, runtime: ToolRuntime[Context]) -> str:
            """Save user info."""
            # Access the store - same as that provided to `create_agent`
            assert runtime.store is not None
            store = runtime.store
            user_id = runtime.context.user_id
            # Store data in the store (namespace, key, data)
            store.put(("users",), user_id, dict(user_info))
            return "Successfully saved user info."

        agent: Runnable = create_agent(
            model=gateway_model,
            tools=[save_user_info],
            store=store,
            context_schema=Context,
        )

        # Run the agent
        agent.invoke(
            {"messages": [{"role": "user", "content": "My name is John Smith"}]},
            # user_id passed in context to identify whose information is being updated
            context=Context(user_id="user_123"),
        )

        # You can access the store directly to get the value
        item = store.get(("users",), "user_123")
        ```

    - **[예제 트레이스 보기](https://smith.langchain.com/public/7e4f7f4f-3653-4032-adc8-e9ccafdb8fb5/r)**

        이 예제의 공개 LangSmith 실행을 엽니다.

=== "PostgreSQL"

    ```python
    from dataclasses import dataclass

    from langchain.agents import create_agent
    from langchain.tools import ToolRuntime, tool
    from langchain_core.runnables import Runnable
    from langgraph.store.postgres import PostgresStore  # type: ignore[import-not-found]
    from typing_extensions import TypedDict

    @dataclass
    class Context:
        user_id: str

    class UserInfo(TypedDict):
        name: str

    @tool
    def save_user_info(user_info: UserInfo, runtime: ToolRuntime[Context]) -> str:
        """Save user info."""
        assert runtime.store is not None
        runtime.store.put(("users",), runtime.context.user_id, dict(user_info))
        return "Successfully saved user info."

    DB_URI = "postgresql://postgres:postgres@localhost:5432/postgres?sslmode=disable"

    with PostgresStore.from_conn_string(DB_URI) as store:
        store.setup()
        agent: Runnable = create_agent(
            "claude-sonnet-4-6",
            tools=[save_user_info],
            store=store,
            context_schema=Context,
        )

        agent.invoke(
            {"messages": [{"role": "user", "content": "My name is John Smith"}]},
            context=Context(user_id="user_123"),
        )
    ```

    - **[예제 트레이스 보기](https://smith.langchain.com/public/cb2f5bd9-15f2-4feb-ab80-e7fd4bce80bb/r)**

        이 예제의 공개 LangSmith 실행을 엽니다.
