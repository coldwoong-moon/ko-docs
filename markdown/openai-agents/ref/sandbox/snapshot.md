<!-- 원문: https://openai.github.io/openai-agents-python/ref/sandbox/snapshot/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `SnapshotSpec`

<a id="agents.sandbox.snapshot"></a>

### `SnapshotSpec` {#agents.sandbox.snapshot.SnapshotSpec}

기반 클래스: `BaseModel`, `abc.ABC`

소스 코드: [`agents/sandbox/snapshot.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/snapshot.py#L214-L225)

### `LocalSnapshotSpec` {#agents.sandbox.snapshot.LocalSnapshotSpec}

기반 클래스: `SnapshotSpec`

소스 코드: [`agents/sandbox/snapshot.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/snapshot.py#L228-L233)

### `RemoteSnapshotSpec` {#agents.sandbox.snapshot.RemoteSnapshotSpec}

기반 클래스: `SnapshotSpec`

소스 코드: [`agents/sandbox/snapshot.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/snapshot.py#L243-L248)

### `LocalSnapshot` {#agents.sandbox.snapshot.LocalSnapshot}

기반 클래스: `SnapshotBase`

소스 코드: [`agents/sandbox/snapshot.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/snapshot.py#L91-L135)

### `RemoteSnapshot` {#agents.sandbox.snapshot.RemoteSnapshot}

기반 클래스: `SnapshotBase`

소스 코드: [`agents/sandbox/snapshot.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/snapshot.py#L154-L211)

### `resolve_snapshot` {#agents.sandbox.snapshot.resolve_snapshot}

```python
resolve_snapshot(
    spec: SnapshotBase | SnapshotSpec | None,
    snapshot_id: str,
) -> SnapshotBase
```

소스 코드: [`agents/sandbox/snapshot.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/snapshot.py#L257-L261)

