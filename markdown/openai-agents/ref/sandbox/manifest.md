<!-- 원문: https://openai.github.io/openai-agents-python/ref/sandbox/manifest/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Manifest`

<a id="agents.sandbox.manifest"></a>

### `Manifest` {#agents.sandbox.manifest.Manifest}

기반 클래스: `BaseModel`

소스 코드: [`agents/sandbox/manifest.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/manifest.py#L249-L597)

#### `with_in_container_mount_credential_exposure_acknowledged` {#agents.sandbox.manifest.Manifest.with_in_container_mount_credential_exposure_acknowledged}

```python
with_in_container_mount_credential_exposure_acknowledged(
    *mount_paths: str | PurePath,
) -> Manifest
```

정확한 컨테이너 내 마운트 경로에 대해 마운트 범위의 자격 증명 노출을 승인합니다.

이 신뢰할 수 있는 애플리케이션 측 정책은 런타임 전용이며 직렬화되지 않습니다.

소스 코드: [`agents/sandbox/manifest.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/manifest.py#L299-L311)

#### `with_in_container_mount_broad_credential_exposure_acknowledged` {#agents.sandbox.manifest.Manifest.with_in_container_mount_broad_credential_exposure_acknowledged}

```python
with_in_container_mount_broad_credential_exposure_acknowledged(
    *mount_paths: str | PurePath,
) -> Manifest
```

정확한 컨테이너 내 마운트 경로에 대해 광범위한 자격 증명 노출을 승인합니다.

광범위한 권한에는 관리형 또는 워크로드 정체성과 외부 자격 증명 파일이 포함됩니다. 이 신뢰할 수 있는 애플리케이션 측 정책은 런타임 전용이며 직렬화되지 않습니다.

소스 코드: [`agents/sandbox/manifest.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/manifest.py#L313-L326)

#### `describe` {#agents.sandbox.manifest.Manifest.describe}

```python
describe(depth: int | None = 1) -> str
```

root 안에 있는 것들의 파일 시스템 표현을 인라인 설명과 함께 보기 좋게 출력합니다. depth는 트리를 얼마나 깊이 렌더링할지 제어합니다. None이면 모든 수준을 렌더링합니다. 예를 들면 다음과 같습니다.

```text
/workspace                      (root)
├── repo/                       # /workspace/repo — my repo
│   └── README.md               # /workspace/repo/README.md
├── data/                       # /workspace/data
│   └── config.json             # /workspace/data/config.json — config
├── mount-data/                 # /workspace/mount-data (mount)
└── notes.txt                   # /workspace/notes.txt
...
```

소스 코드: [`agents/sandbox/manifest.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/manifest.py#L577-L597)

### `Environment` {#agents.sandbox.manifest.Environment}

기반 클래스: `BaseModel`

소스 코드: [`agents/sandbox/manifest.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/manifest.py#L195-L246)

### `EnvEntry` {#agents.sandbox.manifest.EnvEntry}

기반 클래스: `BaseModel`

소스 코드: [`agents/sandbox/manifest.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/manifest.py#L167-L179)

### `EnvValue` {#agents.sandbox.manifest.EnvValue}

기반 클래스: `BaseModel`, `abc.ABC`

소스 코드: [`agents/sandbox/manifest.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/manifest.py#L86-L140)

#### `parse` {#agents.sandbox.manifest.EnvValue.parse}

`classmethod`

```python
parse(payload: object) -> EnvValue
```

매핑을 `type` 필드에 등록된 서브클래스로 역직렬화합니다.

기존 `EnvValue` 인스턴스는 변경 없이 반환됩니다.

소스 코드: [`agents/sandbox/manifest.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/manifest.py#L113-L140)

### `StrEnvValue` {#agents.sandbox.manifest.StrEnvValue}

기반 클래스: `EnvValue`

소스 코드: [`agents/sandbox/manifest.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/manifest.py#L143-L148)

#### `parse` {#agents.sandbox.manifest.StrEnvValue.parse}

`classmethod`

```python
parse(payload: object) -> EnvValue
```

매핑을 `type` 필드에 등록된 서브클래스로 역직렬화합니다.

기존 `EnvValue` 인스턴스는 변경 없이 반환됩니다.

소스 코드: [`agents/sandbox/manifest.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/manifest.py#L113-L140)

