<!-- 원문: https://www.sbert.net/docs/package_reference/util/misc.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# misc

#### `check_teacher_targets` {#sentence_transformers.util.misc.check_teacher_targets}

```python
check_teacher_targets(
    teacher_probabilities: Tensor,
    teacher_logits: Tensor,
    teacher_temperature: float,
    loss_name: str,
) -> None
```

증류 손실의 첫 순방향 계산에서 교사 목표를 한 번 검사합니다.

소프트맥스를 다시 계산하지 않고 손실 자체가 계산한 목표를 받으므로 둘이 서로 어긋날 수 없습니다. 가속기에서 어느 결과를 읽더라도 장치 동기화 비용이 들기 때문에 손실당 한 번만 수행합니다. 이는 손실이 처음 보는 배치만 검사한다는 뜻이기도 합니다. 분할마다 교사 점수의 스케일이 다른 `DatasetDict` 전체에서 손실 하나를 공유하면, 나중에 뽑히는 분할은 검사하지 않고 지나갑니다.

**매개변수**

- **`teacher_probabilities`**: 손실이 사용할, 소프트맥스를 적용한 교사 목표입니다.
- **`teacher_logits`**: 원시 교사 점수이며, 점수가 퍼진 정도를 보고하는 데 사용합니다.
- **`teacher_temperature`**: `teacher_logits`에 이미 적용한 온도입니다.
- **`loss_name`**: 메시지 첫머리에 사용할 손실 클래스 이름입니다.

**예외**

- **`ValueError`**: 교사 점수에 NaN이 있는 경우 발생합니다. NaN이 있으면 첫 역전파에서 손실과 모든 그레이디언트가 NaN이 됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/misc.py#L89-L129)

#### `disable_datasets_caching` {#sentence_transformers.util.misc.disable_datasets_caching}

```python
disable_datasets_caching()
```

datasets 라이브러리의 캐싱을 비활성화하는 컨텍스트 관리자입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/misc.py#L264-L279)

#### `disable_logging` {#sentence_transformers.util.misc.disable_logging}

```python
disable_logging(highest_level=logging.CRITICAL)
```

본문이 실행되는 동안 발생하는 모든 로깅 메시지가 처리되지 않도록 하는 컨텍스트 관리자입니다.

**매개변수**

- **`highest_level`**: 허용할 최대 로깅 수준입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/misc.py#L282-L297)

#### `fullname` {#sentence_transformers.util.misc.fullname}

```python
fullname(obj) -> str
```

Python의 클래스/객체에 대한 전체 이름(package_name.class_name)을 제공합니다. JSON 파일에서 올바른 클래스를 불러오는 데 사용합니다.

**매개변수**

- **`obj`**: 전체 이름을 가져올 객체입니다. 예: 클래스의 인스턴스 또는 클래스 자체.

**반환값**

- (`str`): 객체의 전체 이름입니다.

**예제**

```python
>>> from sentence_transformers.sentence_transformer.losses import MultipleNegativesRankingLoss
>>> from sentence_transformers import SentenceTransformer
>>> from sentence_transformers.util import fullname
>>> model = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')
>>> loss = MultipleNegativesRankingLoss(model)
>>> fullname(loss)
'sentence_transformers.sentence_transformer.losses.multiple_negatives_ranking.MultipleNegativesRankingLoss'
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/misc.py#L33-L58)

#### `import_from_string` {#sentence_transformers.util.misc.import_from_string}

```python
import_from_string(dotted_path: str) -> type
```

점으로 구분된 모듈 경로를 임포트하고 경로의 마지막 이름이 가리키는 어트리뷰트/클래스를 반환합니다. 임포트에 실패하면 ImportError가 발생합니다.

**매개변수**

- **`dotted_path`** (`str`): 점으로 구분된 모듈 경로입니다.

**반환값**

- (`Any`): 경로의 마지막 이름이 가리키는 어트리뷰트/클래스입니다.

**예외**

- **`ImportError`**: 임포트에 실패한 경우 발생합니다.

**예제**

```python
>>> import_from_string('sentence_transformers.sentence_transformer.losses.multiple_negatives_ranking.MultipleNegativesRankingLoss')
<class 'sentence_transformers.sentence_transformer.losses.multiple_negatives_ranking.MultipleNegativesRankingLoss'>
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/misc.py#L132-L168)

#### `import_module_class` {#sentence_transformers.util.misc.import_module_class}

```python
import_module_class(
    class_ref: str,
    model_name_or_path: str | None = None,
    *,
    trust_remote_code: bool = False,
    revision: str | None = None,
    code_revision: str | None = None,
    token: bool | str | None = None,
    cache_folder: str | None = None,
    local_files_only: bool = False,
) -> type
```

모듈 클래스 참조를 클래스 객체로 변환합니다.

`sentence_transformers.*` 네임스페이스의 클래스 참조는 `import_from_string()`으로 직접 임포트합니다. 그 밖의 클래스 참조(예: `modeling_my_model.CustomTransformer` 같은 리포지토리 로컬 사용자 지정 클래스)는 먼저 `transformers.dynamic_module_utils.get_class_from_dynamic_module()`로 모델 디렉터리에서 모델링 파일을 가져오려고 시도하고, 동적 불러오기를 적용할 수 없거나 실패하면 `import_from_string()`으로 대체합니다.

`sentence_transformers.*` 네임스페이스 밖의 클래스를 임포트하면 모델 설정이 선택한 코드(동적 불러오기를 통한 리포지토리 호스팅 모델링 코드 또는 직접 임포트를 통한 로컬 설치 패키지)가 실행됩니다. 이런 클래스를 불러오려면 Hugging Face Hub 리포지토리와 마찬가지로 로컬 디렉터리에서도 `trust_remote_code=True`가 필요합니다.

**버전 6.0에서 변경:** `sentence_transformers.*` 네임스페이스 밖의 모듈 클래스를 임포트하려면 이제 `model_name_or_path`가 설정될 때마다 `trust_remote_code=True`가 필요합니다. 이전에는 로컬 `model_name_or_path`를 암묵적으로 신뢰했고, 신뢰할 수 없는 임포트는 `FutureWarning`을 내면서도 임포트되었습니다.

**매개변수**

- **`class_ref`**: 점으로 구분된 클래스 경로입니다. 정규화된 전체 `sentence_transformers.*` 경로이거나 `modeling_<name>.<ClassName>` 같은 리포지토리 로컬 참조입니다.
- **`model_name_or_path`**: 리포지토리 로컬 모델링 파일을 가져오는 데 사용하는 Hub 리포지토리 ID 또는 로컬 디렉터리입니다. 동적 불러오기에 필요합니다.
- **`trust_remote_code`**: 모델 설정이 선택한 코드를 신뢰하고 임포트할지 여부입니다. `model_name_or_path`가 설정된 경우 `sentence_transformers.*`가 아닌 클래스를 임포트하는 데 필요하며, 리포지토리에 호스팅된 모델링 파일의 동적 불러오기를 허용합니다. 명시적인 None을 포함한 모든 거짓 값은 False로 취급합니다.
- **`revision`**: 모델링 파일을 가져올 Hub 리비전입니다.
- **`code_revision`**: 모델링 코드의 리비전을 별도로 고정하는 선택적 값입니다(설정하면 `revision`을 재정의함).
- **`token`**: Hugging Face Hub 인증 토큰입니다. 비공개 리포지토리에서 모델링 파일을 가져오는 데 필요합니다.
- **`cache_folder`**: Hugging Face Hub 캐시 디렉터리를 재정의하는 선택적 값입니다.
- **`local_files_only`**: True이면 캐시된 파일만 사용하고 Hub에 접속하지 않습니다.

**반환값**

- 찾아낸 클래스입니다.

**예외**

- **`ValueError`**: `class_ref`가 `sentence_transformers.*` 네임스페이스 밖에 있고, `model_name_or_path`가 설정되어 있으며, `trust_remote_code`가 True가 아닌 경우 발생합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/misc.py#L171-L261)

#### `similarity_fct_name` {#sentence_transformers.util.misc.similarity_fct_name}

```python
similarity_fct_name(similarity_fct: Callable) -> str
```

손실의 점수 계산 콜러블을 읽기 쉬운 설정 딕셔너리로 표현한 것입니다. `get_config_dict`를 노출하는 객체(예: 설정된 지표 클래스)와 `functools.partial()` 바인딩에는 그 설정이 포함됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/misc.py#L61-L86)
