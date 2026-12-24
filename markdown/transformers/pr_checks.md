<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/pr_checks | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 풀 리퀘스트 검사

풀 리퀘스트를 열면 Hugging Face CI가 여러 가지 검사를 실행하며, PR을 병합하려면 모두 통과해야 합니다.

- [CI 수정하기](#fixing-the-ci)는 검사를 통과하기 위해 로컬에서 실행할 명령을 나열합니다.
- 그 뒤의 절은 [코드 품질](#code-quality)과 [저장소 일관성](#repository-consistency) 등 각 검사가 무엇을 검증하는지 설명합니다.
- [테스트](#tests)는 실행되는 테스트, 테스트 범주, 느린 테스트를 설명합니다.

## CI 수정하기

대부분의 경우 가장 흔한 실패인 코드 품질 검사를 통과하는 데는 `make style`이면 충분합니다.

```bash
make style
```

저장소 일관성, 사본 또는 자동 생성된 파일에서 실패하면 `make fix-repo`를 실행하세요. 스타일, 사본, 독스트링, 자동 생성된 파일을 한 번에 수정합니다.

```bash
make fix-repo
```

변경이 크다면 아래의 세 명령을 순서대로 실행하면 모든 검사를 다룹니다. 더 무겁지만 푸시하기 전에 모든 것을 잡아냅니다.

```bash
make fix-repo   # auto-fix everything that can be auto-fixed
make typing     # check types and model structure, fix any errors manually
make check-repo # verify all checks pass, fix anything that remains
```

`make typing`은 직접 수정해야 하는 타입 오류와 모델 구조 위반을 잡아냅니다. `make check-repo`는 마지막으로 읽기 전용 검사를 수행하므로 모든 것이 준비되었는지 확인할 수 있습니다.

!!! note

    CI는 가끔 불안정합니다. 변경 사항과 관련 없는 것에서 검사가 실패하면 유지 관리자에게 다시 실행해 달라고 요청하세요.


## 코드 품질

코드 품질 검사는 서식, 임포트, 타입 검사, 모델 구조 규칙을 다룹니다. `make fix-repo`와 `make typing`에 해당합니다.

`make style`(`make fix-repo`에 포함)은 [Ruff](https://docs.astral.sh/ruff/) 린팅과 서식, `__init__.py`의 임포트 정렬 순서, 자동 매핑의 일관성을 자동으로 수정합니다.

`make typing`은 [ty](https://docs.astral.sh/ty/)로 타입 검사를 수행하고, 설정 클래스 명명 규칙과 `forward()` 시그니처를 다루는 TRansFormers(TRF) 규칙을 검증합니다. 타입 오류와 TRF 위반은 구체적인 규칙 번호를 보고하며 직접 수정해야 합니다. 규칙은 [mlinter](https://github.com/huggingface/transformers-mlinter) 저장소에 있습니다. 모든 TRF 규칙을 보려면 `python -m utils.mlinter --list-rules`를, 특정 규칙의 전체 문서를 보려면 `python -m utils.mlinter --rule TRFXXX`를 실행하세요.

TRF 규칙에 예외가 필요하면 다음 중 하나를 선택하세요(자세한 내용은 [위반 억제하기](modeling_rules.md#suppressing-violations) 참고).

- `utils/mlinter/rules.toml`에서 해당 규칙의 `allowlist_models` 리스트에 모델 이름을 추가하세요. 모델 파일 전체에 예외가 필요할 때 사용하세요.
- 표시된 구문과 같은 줄이나 바로 윗줄에 `# trf-ignore: TRFXXX`를 추가하세요. 표시된 구문 하나에만 예외가 필요할 때 사용하세요.

## 저장소 일관성

저장소 일관성 검사는 첫 번째 실패에서 멈춘다는 점을 제외하면 `make check-repo`와 비슷합니다. 아래 범주 전반에서 저장소의 내부 일관성을 유지합니다. 공개 객체는 계속 임포트할 수 있고, 복사된 코드는 원본과 동기화되며, 자동 생성된 파일(더미, doctest, 메타데이터)은 코드의 현재 상태를 반영합니다. 새 모델에 대해서는 모든 새 모델 클래스가 자동 매핑에 등록되어 있는지도 검증합니다.

| 범주 | 검증하는 내용 | 자동 수정 여부 |
|---|---|---|
| Init 파일 | `src/transformers/models/`의 `__init__.py` 파일이 최신 상태인지 | `make fix-repo` |
| 사본과 모듈식 | `# Copied from` 블록이 원본과 일치하고 모듈식으로 생성된 파일이 최신 상태인지 | `make fix-repo` |
| 독스트링과 문서 | 인수 독스트링이 함수 시그니처와 일치하는지, 그리고 문서 목차 | `make fix-repo` |
| 자동 생성된 파일 | 더미, 파이프라인 타입, doctest 목록, 메타데이터, 의존성 테이블 | `make fix-repo` |
| 설정 검증 | 설정 클래스의 독스트링에 유효한 체크포인트가 있고 설정 어트리뷰트가 모델링 파일과 일치하는지 | 수동 |
| 리뷰어 지정 | 모든 모델 디렉터리와 리뷰어 파일의 모든 규칙이 여전히 리뷰어에게 이르는지 | 수동 |

## 리뷰어 지정

`.github/scripts/codeowners_for_review_action`은 누가 어떤 파일을 리뷰하는지 기록합니다.

소유권은 파일마다, 가장 구체적인 것부터 결정됩니다.

| 위치 | 형태 | 용도 |
|---|---|---|
| 모델 파일 | `modular_<model>.py` 또는 `modeling_<model>.py`의 맨 앞 주석 블록에 있는 `# Reviewers: @login` | 모달리티 소유자가 아닌 다른 사람이 필요한 모델. 모듈식 변환기가 생성된 모델링 파일에 헤더를 복사하므로 다시 생성해도 태그가 유지됩니다 |
| 경로 규칙 | `.github/scripts/codeowners_for_review_action`의 `/src/transformers/<area>/ @login` | 모델이 아닌 모든 것 |
| 모달리티 테이블 | 같은 파일의 `@@modality/vision @login` | 문서 페이지가 `docs/source/en/_toctree.yml`의 해당 섹션에 있는 모든 모델 |
| 포괄 규칙 | `* @Rocketknight1 @ArthurZucker` | 다른 어떤 것도 차지하지 않은 모든 것 |

새 모델은 어디에도 항목이 필요하지 않습니다. 문서 목차 검사가 이미 요구하는 대로 문서 페이지를 `_toctree.yml`에 추가하면 모델이 모달리티에 배치되고, 그때부터 모달리티 테이블이 모델을 다룹니다.

`make check-repository-consistency`는 `utils/check_reviewers.py`를 실행합니다. 이 검사는 모델이 포괄 규칙 외에는 아무에게도 이르지 않거나, 규칙이 더 이상 어떤 파일과도 일치하지 않거나, 모달리티 테이블이 목차와 일치하지 않으면 실패합니다. 검사에 쓰는 리졸버는 `transformers`의 의존성이 아닙니다. `utils/checkers-requirements.txt`에 나열되어 있으며, 검사 러너가 환경에서 처음 실행될 때 설치합니다. 오프라인 등의 이유로 설치할 수 없으면 검사는 이를 보고하고, 막는 대신 통과합니다.
 소유자가 없는 `src/transformers/models` 밖의 경로는 참고 사항으로 보고됩니다. 다음 명령으로 나열하세요.

```bash
python utils/check_reviewers.py --strict
```

## 테스트

CI는 PR이 변경하는 내용에 따라 대상이 되는 일부 테스트를 실행합니다. 서로 결합된 테스트를 잡아내기 위해 [pytest-random-order](https://github.com/jbasko/pytest-random-order)로 테스트를 약간 무작위화된 순서로 실행합니다. 실행을 시작할 때 무작위 시드를 출력하므로 `--random-order-seed=<seed>`로 같은 순서를 재현할 수 있습니다.

테스트가 로컬 GPU에서는 통과하지만 CI에서 실패하면 `TRANSFORMERS_TEST_DEVICE="cpu"`를 설정해 CPU에서 실패를 재현할 수 있는지 확인하세요.

```bash
TRANSFORMERS_TEST_DEVICE="cpu" pytest tests/models/my_model/ -v
```

아래 절에서는 테스트 선택이 동작하는 방식, 실행되는 작업, 느린 테스트를 다루는 방법을 설명합니다.

### 테스트 선택

CI는 모든 PR에서 전체 테스트 스위트를 실행하지는 않습니다. CI는 모든 PR에서 `@slow` 데코레이터가 붙은 테스트를 건너뛰며, PR이 리뷰에 들어가면 유지 관리자가 GPU에서 실행합니다.

`utils/tests_fetcher.py`는 변경된 파일에서 임포트 의존성을 추적해 영향을 받는 테스트를 식별하고 그 테스트만 실행합니다. 공유 유틸리티를 건드렸을 때 다른 모델의 회귀도 잡아냅니다. 페처는 변경된 파일과 영향을 받는 테스트를 출력한 다음 목록을 `tests_torch_test_list.txt`에 씁니다.

CI가 실행하는 것을 정확히 재현하려면 페처를 사용하세요.

```bash
python utils/tests_fetcher.py
python -m pytest -n 8 --dist=loadfile -rA -s $(cat test_preparation/tests_torch_test_list.txt)
```

!!! tip

    `modeling_utils.py`나 `generation/utils.py` 같은 핵심 파일을 변경하면 영향을 받는 일부가 아니라 모든 모델 테스트가 실행됩니다.


모델의 모든 테스트를 무조건 실행할 수도 있습니다. 직접 실행은 더 빠른 로컬 점검이지만, 건드린 공유 코드 때문에 다른 모델에 생긴 회귀는 잡아내지 못합니다.

```bash
pytest tests/models/my_model/ -v
```

### 테스트 작업 범주

테스트는 병렬 CI 작업으로 나뉘며, 각 작업은 경로 패턴으로 파일을 선택합니다. 모델 PR과 관련된 작업은 다음과 같습니다.

- `tests_torch`: 모델링 테스트(`tests/models/*/test_modeling_*.py`)
- `tests_tokenization`: 토크나이저 테스트(`tests/models/*/test_tokenization_*.py`)
- `tests_processors`: 프로세서와 특징 추출기 테스트(`tests/models/*/test_(processing|image_processing|feature_extractor)_*.py`)
- `tests_generate`: 생성 테스트
- `pipelines_torch`: 파이프라인 테스트
- `tests_training_ci`: 학습 루프 테스트
- `tests_tensor_parallel_ci`: 텐서 병렬 처리 테스트
- `tests_fsdp_ci`: FSDP 테스트

### 느린 테스트

일반 CI 실행은 `@slow` 데코레이터가 붙은 테스트를 건너뜁니다. 이 테스트는 실제 체크포인트를 다운로드하거나 상당한 연산이 필요하므로 GPU 인스턴스에서 실행되며, PR이 리뷰에 들어가면 유지 관리자가 실행합니다.

느린 테스트는 NVIDIA A10에서 실행되며, 수치 결과는 CI 하드웨어와 로컬 컴퓨터 사이에서 조금씩 다를 수 있습니다. 새 모델을 추가할 때 필요하면 보통 유지 관리자가 테스트에서 이 값을 조정합니다.

아래 명령으로 느린 테스트를 로컬에서 실행하세요.

```bash
RUN_SLOW=1 python -m pytest tests/models/my_model/ -v
```

### 모델 통합 계약

모델 통합 계약(MIC)은 작은 픽스처에서 게시된 모델의 문서화된 사용 코드를 실행하고, 출력을 리뷰된 기댓값인 기준값과 비교합니다. `fast-integration / transformers` 작업은 변경 사항이 선택하는 계약을 실행하며([로컬에서 모델 통합 계약 실행하기](testing.md#run-model-integration-contracts-locally) 참고), 요약에 모든 빨간색 사례를 나열합니다.

PR의 베이스에서는 녹색이고 PR에서는 빨간색이면, 즉 PR이 원인이면 빨간색 사례는 **차단**됩니다. 그 밖의 빨간색 사례는 직접 수정할 필요가 없는 경고입니다. `main`이 이미 빨간색이거나, 설정 오류(누락된 기준값, 픽스처 드리프트)이거나, 알려진 실패가 이제 통과하는 경우입니다. 이 작업이 아직 PR을 실패시키지는 않지만, 차단된 사례는 병합 전에 해결해야 합니다. PR의 봇 댓글은 차단된 사례를 계약 실행 링크와 함께 나열하며, 차단된 것이 없어지면 해결됨으로 표시됩니다.

차단된 사례가 있으면 새 출력이 회귀인지 의도한 변경인지 판단하세요.

- **회귀**: PR에서 수정하세요. `make run-mic MODEL=<model>`로 로컬에서 재현하세요.
- **의도한 변경**(버그 수정, 새 기본값, 다르지만 올바른 커널): PR의 기준값을 업데이트하세요. 새 값은 PR의 최신 계약 실행에서 나오므로, 최종 변경 사항을 푸시하고 계약 작업이 끝날 때까지 기다리세요. 그다음 저장소에 쓰기 권한이 있는 사람이 첫 줄에 업데이트할 모델을 적어 PR에 댓글을 답니다.

    ```text
    record-mic: gptj codegen
    ```

    또는 브랜치의 체크아웃에서 `make record-mic MODEL="gptj codegen"`을 실행합니다(브랜치에 PR이 없으면 `PR=<number>` 추가). 모델은 모델 유형(`gptj`), 계약 또는 대상으로 지정할 수 있습니다. 봇이 리뷰할 값을 PR에 답글로 달고, PR의 다음 계약 실행에서 그 값을 사용합니다.

새 값은 병합될 때까지 해당 PR에만 적용됩니다. 병합 커밋부터는 이후의 PR, `main`, 이후 커밋의 재실행 등 모든 실행이 새 값을 사용합니다. 이전 커밋의 실행은 이전 값을 유지하므로 변경 때문에 빨간색이 되지 않습니다. 병합 후에는 아무것도 업데이트할 필요가 없습니다. `make run-mic`은 예외입니다. `tests/contracts.lock`에 고정된 플릿을 기준으로 검사하고 기록된 값을 적용하지 않으므로, 다시 기록한 사례는 고정값이 업데이트될 때까지 로컬에서 빨간색으로 남습니다.

기록할 수 없는 경우, 변경을 의도한 것으로 리뷰한 유지 관리자가 대신 `mic-intended-change` 레이블을 추가할 수 있습니다. 그러면 차단된 사례는 경고만 표시하며, 기준값을 별도로 업데이트하지 않으면 병합 후 `main`이 빨간색이 됩니다.

`New model` 레이블이 붙은 PR은 계약 때문에 차단되지 않습니다. 빨간색 사례는 경고입니다.

### 문서 빌드

`build_pr_documentation` 작업은 문서를 빌드하고 미리보기를 생성합니다. 봇이 PR에 미리보기 링크를 게시하며, 병합하기 전에 검사를 통과해야 합니다. 실패의 대부분은 `toctree`에 항목이 누락된 경우입니다. 로컬에서 문서를 빌드하려면 docs 폴더의 [README.md](https://github.com/huggingface/transformers/tree/main/docs)를 참고하세요.

## `# Copied from` 문법

!!! warning

    새 모델에는 항상 `# Copied from`보다 [모듈식 워크플로](modular_transformers.md)(`modular_*.py`)를 사용하세요. 가능하면 `# Copied from`을 피하세요.


`# Copied from` 메커니즘은 복사된 코드를 원본과 동기화된 상태로 유지합니다. `make fix-repo`를 실행하면 모든 `# Copied from` 블록을 검사하고 원본과 일치하도록 업데이트하므로, `# Copied from` 블록 안의 편집 내용은 덮어써집니다. 대신 원본을 편집하고 `make fix-repo`가 변경 사항을 전파하게 하세요.

`# Copied from`의 기본 형식은 다음과 같습니다.

```py
# Copied from transformers.models.bert.modeling_bert.BertSelfOutput

# Copied from transformers.models.bert.modeling_bert.BertAttention with Bert->Roberta

# Copied from transformers.models.bert.modeling_bert.BertForSequenceClassification with Bert->MobileBert all-casing
```

`with model->newModel` 문법은 복사한 뒤 문자열 치환을 적용합니다. 치환이 여러 개이면 쉼표로 구분하며, 왼쪽에서 오른쪽으로 적용됩니다. `all-casing` 옵션은 모든 대소문자 변형을 한 번에 치환합니다(`Bert`, `bert`, `BERT`가 `MobileBert`, `mobilebert`, `MOBILEBERT`가 됨).
