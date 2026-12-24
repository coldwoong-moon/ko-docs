<!-- 원문: https://www.sbert.net/docs/package_reference/util/environment.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# environment

#### `check_package_availability` {#sentence_transformers.util.environment.check_package_availability}

```python
check_package_availability(package_name: str, owner: str) -> bool
```

올바른 소유자가 제공하는 패키지를 사용할 수 있는지 확인합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/environment.py#L92-L101)

#### `check_version_requirements` {#sentence_transformers.util.environment.check_version_requirements}

```python
check_version_requirements(
    requirements: dict[str, Any] | None,
    source: str | None = None,
) -> None
```

설치된 패키지가 모델이 선언한 버전 요구 사항을 충족하는지 확인합니다.

해석할 수 없는 요구 사항(예: 잘못된 지정자)은 경고로 기록하고 건너뛰므로, 모델 설정의 오타 때문에 모델을 불러올 수 없게 되는 일은 없습니다.

**매개변수**

- **`requirements`** (`dict[str, Any], optional`): 패키지 이름을 [PEP 440](https://peps.python.org/pep-0440/#version-specifiers) 버전 지정자에 매핑한 것입니다. 예: `{"transformers": ">=5.15", "peft": ">=0.18,<0.20"}`. 값은 지정자 대신 `"specifier"`와, 요구 사항을 충족하지 않을 때 무엇이 잘못되는지 설명하는 `"reason"`을 가진 딕셔너리일 수도 있습니다. 특별한 패키지 이름 `"python"`은 실행 중인 Python 버전과 비교합니다.
- **`source`** (`str, optional`): 요구 사항을 선언한 모델 이름 또는 경로이며, 오류 메시지에 사용합니다. 기본값은 None입니다.

**예외**

- **`ImportError`**: 하나 이상의 요구 사항을 충족하지 않는 경우 발생합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/environment.py#L146-L209)

#### `get_device_name` {#sentence_transformers.util.environment.get_device_name}

```python
get_device_name() -> str
```

이 모듈이 실행 중인 장치의 이름을 반환합니다.

이 함수는 단일 장치 또는 기본적인 분산 학습 구성만 지원합니다. cuda 장치의 분산 모드에서는 랭크를 사용하여 특정 CUDA 장치를 할당합니다.

**반환값**

- (`str`): 'cuda:2', 'mps', 'npu', 'xpu', 'hpu', 'neuron:0', 'cpu' 같은 장치 이름입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/environment.py#L56-L89)

#### `get_installed_version` {#sentence_transformers.util.environment.get_installed_version}

```python
get_installed_version(package_name: str) -> str | None
```

설치된 패키지의 버전을 반환하며, 패키지를 찾을 수 없으면 None을 반환합니다.

편집 가능 설치의 메타데이터는 실제로 실행되는 코드보다 뒤처지므로, 이미 임포트한 모듈의 `__version__`이 배포 메타데이터보다 우선합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/environment.py#L126-L143)

#### `is_accelerate_available` {#sentence_transformers.util.environment.is_accelerate_available}

```python
is_accelerate_available() -> bool
```

Huggingface accelerate 라이브러리를 사용할 수 있으면 True를 반환합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/environment.py#L104-L108)

#### `is_datasets_available` {#sentence_transformers.util.environment.is_datasets_available}

```python
is_datasets_available() -> bool
```

Huggingface datasets 라이브러리를 사용할 수 있으면 True를 반환합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/environment.py#L111-L115)

#### `is_dist_initialized` {#sentence_transformers.util.environment.is_dist_initialized}

```python
is_dist_initialized() -> bool
```

`torch.distributed`를 사용할 수 있고 초기화되었는지 여부를 반환합니다.

사용 가능 여부를 먼저 확인해야 합니다. 일부 PyTorch 빌드(예: ROCm 또는 CPU 전용)는 `torch.distributed.is_available() == False`를 보고하고 `is_initialized` 같은 API를 노출하지 않으므로, 이런 API를 직접 호출하면 `AttributeError`가 발생합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/environment.py#L45-L53)

#### `is_training_available` {#sentence_transformers.util.environment.is_training_available}

```python
is_training_available() -> bool
```

Sentence Transformers 모델 학습에 필요한 의존성, 즉 Huggingface datasets와 Huggingface accelerate가 있으면 True를 반환합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/environment.py#L118-L123)

#### `suggest_extra_on_exception` {#sentence_transformers.util.environment.suggest_extra_on_exception}

```python
suggest_extra_on_exception() -> Generator[None, None, None]
```

멀티모달 의존성이 없을 때 설치 안내와 함께 ImportError/AttributeError를 다시 발생시킵니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/environment.py#L32-L42)
