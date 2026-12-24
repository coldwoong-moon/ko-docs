<!-- 원문: https://docs.ragas.io/en/stable/references/run_config/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 실행 구성


<a id="ragas.run_config"></a>

## `RunConfig` {#ragas.run_config.RunConfig}

`dataclass`

```python
RunConfig(
    timeout: int = 180,
    max_retries: int = 10,
    max_wait: int = 60,
    max_workers: int = 16,
    exception_types: t.Union[t.Type[BaseException], t.Tuple[t.Type[BaseException], ...]] = (Exception,),
    log_tenacity: bool = False,
    seed: int = 42,
)
```

Ragas 작업의 타임아웃, 재시도, 시드를 위한 구성입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `timeout` | `int` | 단일 작업을 기다리는 최대 시간(초)입니다. 기본값은 180입니다. | `180` |
| `max_retries` | `int` | 최대 재시도 횟수입니다. 기본값은 10입니다. | `10` |
| `max_wait` | `int` | 재시도 사이의 최대 대기 시간(초)입니다. 기본값은 60입니다. | `60` |
| `max_workers` | `int` | 동시에 실행되는 워커의 최대 수입니다. 기본값은 16입니다. | `16` |
| `exception_types` | `Union[Type[BaseException], Tuple[Type[BaseException], ...]]` | 포착해 재시도할 예외 타입입니다. 기본값은 (Exception,)입니다. | `(Exception,)` |
| `log_tenacity` | `bool` | tenacity를 사용해 재시도를 로그로 남길지 여부입니다. 기본값은 False입니다. | `False` |
| `seed` | `int` | 재현성을 위한 난수 시드입니다. 기본값은 42입니다. | `42` |

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `rng` | `numpy.random.Generator` | 지정한 시드로 초기화된 난수 생성기입니다. |

!!! note "참고"
    `__post_init__` 메서드는 지정한 시드를 사용해 `rng` 어트리뷰트를 numpy 난수 생성기로 초기화합니다.

[`ragas/run_config.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/run_config.py)의 소스 코드

## `add_retry` {#ragas.run_config.add_retry}

```python
add_retry(fn: WrappedFn, run_config: RunConfig) -> WrappedFn
```

제공된 RunConfig를 사용해 주어진 함수에 재시도 기능을 추가합니다.

이 함수는 tenacity 라이브러리를 사용해 입력 함수를 재시도 로직으로 감쌉니다. RunConfig의 설정을 기반으로 재시도 동작을 구성합니다.

!!! note "참고"
    - RunConfig에서 log_tenacity가 활성화되어 있으면 재시도에 대한 로깅을 설정합니다.
    - 재시도 로직은 대기 시간에 무작위 지터를 적용한 지수 백오프를 사용합니다.
    - 재시도 횟수와 재시도할 예외 타입은 RunConfig를 기반으로 구성됩니다.

[`ragas/run_config.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/run_config.py#L66-L94)의 소스 코드

## `add_async_retry` {#ragas.run_config.add_async_retry}

```python
add_async_retry(fn: WrappedFn, run_config: RunConfig) -> WrappedFn
```

함수가 실패하면 재시도하는 데코레이터입니다.

[`ragas/run_config.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/run_config.py#L97-L115)의 소스 코드

