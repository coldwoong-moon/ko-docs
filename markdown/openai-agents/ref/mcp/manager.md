<!-- 원문: https://openai.github.io/openai-agents-python/ref/mcp/manager/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Manager`

<a id="agents.mcp.manager"></a>

### `MCPServerManager` {#agents.mcp.manager.MCPServerManager}

기반 클래스: `AbstractAsyncContextManager['MCPServerManager']`

MCP 서버 수명 주기를 관리하고 연결된 서버만 노출합니다.

이 헬퍼를 사용하면 MCP 연결/정리를 같은 태스크에서 유지하고 서버를 사용할 수 없을 때 실행이 실패하는 것을 피할 수 있습니다. 관리자는 각 서버에 연결을 시도한 다음 `active_servers`를 통해 연결된 부분 집합을 노출합니다.

!!! example "기본 사용법"
    ```python
    async with MCPServerManager([server_a, server_b]) as manager:
        agent = Agent(
            name="Assistant",
            instructions="...",
            mcp_servers=manager.active_servers,
        )
    ```

!!! example "FastAPI lifespan 예제"
    ```python
    @asynccontextmanager
    async def lifespan(app: FastAPI):
        async with MCPServerManager([server_a, server_b]) as manager:
            app.state.mcp_manager = manager
            yield

    app = FastAPI(lifespan=lifespan)
    ```

중요한 동작은 다음과 같습니다.

- `active_servers`에는 성공적으로 연결된 서버만 포함됩니다. `failed_servers`는 실패한 서버를 담고, `errors`는 서버를 오류에 매핑합니다.
- `drop_failed_servers=True`는 실패한 서버를 `active_servers`에서 제거합니다(권장). False이면 `active_servers`에 여전히 모든 서버가 포함됩니다.
- `strict=True`는 첫 번째 연결 실패 시 예외를 발생시킵니다. False이면 실패가 기록되고 나머지 서버로 실행을 진행할 수 있습니다.
- `reconnect(failed_only=True)`는 실패한 서버를 다시 시도하고 `active_servers`를 갱신합니다.
- `connect_in_parallel=True`는 서버마다 전용 워커 태스크를 사용하여, 정리를 위한 태스크 선호도를 유지하면서 동시 연결을 허용합니다.
- 수명 주기 타임아웃은 생성과 할당 시 검증됩니다. 양의 유한한 초 단위 값 또는 타임아웃을 비활성화하는 `None`을 받습니다. 0은 즉각적인 기한을 만들기 때문에 거부됩니다.

소스 코드: [`agents/mcp/manager.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/manager.py#L260-L711)

#### `active_servers` {#agents.mcp.manager.MCPServerManager.active_servers}

`property`

```python
active_servers: list[MCPServer]
```

연결 시도 후 활성 MCP 서버를 반환합니다.

#### `all_servers` {#agents.mcp.manager.MCPServerManager.all_servers}

`property`

```python
all_servers: list[MCPServer]
```

이 인스턴스가 관리하는 모든 MCP 서버를 반환합니다.

#### `failed_servers` {#agents.mcp.manager.MCPServerManager.failed_servers}

`property`

```python
failed_servers: list[MCPServer]
```

실패가 기록된 MCP 서버의 스냅샷을 반환합니다.

#### `errors` {#agents.mcp.manager.MCPServerManager.errors}

`property`

```python
errors: dict[MCPServer, BaseException]
```

기록된 MCP 서버 오류의 스냅샷을 반환합니다.

#### `connect_timeout_seconds` {#agents.mcp.manager.MCPServerManager.connect_timeout_seconds}

`property` `writable`

```python
connect_timeout_seconds: float | None
```

수명 주기 연결 타임아웃을 반환합니다.

#### `cleanup_timeout_seconds` {#agents.mcp.manager.MCPServerManager.cleanup_timeout_seconds}

`property` `writable`

```python
cleanup_timeout_seconds: float | None
```

수명 주기 정리 타임아웃을 반환합니다.

#### `connect_all` {#agents.mcp.manager.MCPServerManager.connect_all}

`async`

```python
connect_all() -> list[MCPServer]
```

모든 서버를 순서대로 연결하고 활성 리스트를 반환합니다.

소스 코드: [`agents/mcp/manager.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/manager.py#L380-L387)

#### `reconnect` {#agents.mcp.manager.MCPServerManager.reconnect}

`async`

```python
reconnect(*, failed_only: bool = True) -> list[MCPServer]
```

서버에 다시 연결하고 활성 리스트를 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `failed_only` | `bool` | True이면 이전에 실패한 서버만 다시 시도합니다. False이면 모든 서버를 정리하고 다시 시도합니다. | `True` |

소스 코드: [`agents/mcp/manager.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/manager.py#L426-L438)

#### `cleanup_all` {#agents.mcp.manager.MCPServerManager.cleanup_all}

`async`

```python
cleanup_all() -> None
```

모든 서버를 정리하며, 순서를 아는 경우 순차 연결을 역순으로 해제합니다.

소스 코드: [`agents/mcp/manager.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/mcp/manager.py#L475-L482)

