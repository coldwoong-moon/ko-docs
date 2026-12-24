<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 일반 유틸리티

이 페이지는 `utils.py` 파일에 있는 Transformers의 일반 유틸리티 함수를 모두 나열합니다.

대부분은 라이브러리의 일반 코드를 살펴볼 때만 유용합니다.

## 열거형과 네임드튜플


### `transformers.utils.ExplicitEnum` {#transformers.utils.ExplicitEnum}

```python
class transformers.utils.ExplicitEnum(
    value,
    names=None,
    *,
    module=None,
    qualname=None,
    type=None,
    start=1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/generic.py#L709)

누락된 값에 대해 더 명시적인 오류 메시지를 제공하는 열거형입니다.


### `transformers.utils.PaddingStrategy` {#transformers.utils.PaddingStrategy}

```python
class transformers.utils.PaddingStrategy(
    value,
    names=None,
    *,
    module=None,
    qualname=None,
    type=None,
    start=1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/generic.py#L721)

[`PreTrainedTokenizerBase.__call__`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.__call__)의 `padding` 인수에 사용할 수 있는 값입니다. IDE의 탭 완성에 유용합니다.


### `transformers.utils.TensorType` {#transformers.utils.TensorType}

```python
class transformers.utils.TensorType(
    value,
    names=None,
    *,
    module=None,
    qualname=None,
    type=None,
    start=1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/generic.py#L732)

[`PreTrainedTokenizerBase.__call__`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.__call__)의 `return_tensors` 인수에 사용할 수 있는 값입니다. IDE의 탭 완성에 유용합니다.


## 특수 데코레이터


### `transformers.utils.add_start_docstrings` {#transformers.utils.add_start_docstrings}

```python
transformers.utils.add_start_docstrings(*docstr)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/doc.py#L38)


### `transformers.utils.add_start_docstrings_to_model_forward` {#transformers.utils.add_start_docstrings_to_model_forward}

```python
transformers.utils.add_start_docstrings_to_model_forward(*docstr)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/doc.py#L46)


### `transformers.utils.add_end_docstrings` {#transformers.utils.add_end_docstrings}

```python
transformers.utils.add_end_docstrings(*docstr)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/doc.py#L82)


### `transformers.utils.add_code_sample_docstrings` {#transformers.utils.add_code_sample_docstrings}

```python
transformers.utils.add_code_sample_docstrings(
    *docstr,
    processor_class=None,
    checkpoint=None,
    output_type=None,
    config_class=None,
    mask='[MASK]',
    qa_target_start_index=14,
    qa_target_end_index=15,
    model_cls=None,
    modality=None,
    expected_output=None,
    expected_loss=None,
    real_checkpoint=None,
    revision=None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/doc.py#L969)


### `transformers.utils.replace_return_docstrings` {#transformers.utils.replace_return_docstrings}

```python
transformers.utils.replace_return_docstrings(output_type=None, config_class=None)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/doc.py#L1063)


## 기타 유틸리티


### `transformers.utils._LazyModule` {#transformers.utils._LazyModule}

```python
class transformers.utils._LazyModule(
    name: str,
    module_file: str,
    import_structure: IMPORT_STRUCTURE_T,
    module_spec: importlib.machinery.ModuleSpec | None = None,
    extra_objects: dict[str, object] | None = None,
    explicit_import_shortcut: dict[str, list[str]] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/import_utils.py#L2567)

모든 객체를 노출하지만 객체가 요청될 때만 관련 임포트를 수행하는 모듈 클래스입니다.
