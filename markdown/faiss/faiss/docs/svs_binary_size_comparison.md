<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/faiss/docs/svs_binary_size_comparison.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# Faiss SVS 바이너리 크기 비교

## 개요

이 문서는 (SVS가 없는) 기본 `faiss` 타깃과 (SVS를 지원하는) `faiss_svs` 타깃의 바이너리 크기를 비교하는 방법을 설명합니다.

## 배경

SVS(Scalable Vector Search)는 추가 인덱스 구현을 더하는 Faiss의 선택적 기능입니다. SVS를 포함하면 바이너리 크기가 커지므로, SVS 기능이 필요 없는 사용자의 바이너리가 비대해지지 않도록 선택적 타깃으로 분리했습니다.

## 타깃

| 타깃 | 설명 |
|---|---|
| `//faiss:faiss` | SVS가 없는 기본 Faiss 라이브러리 |
| `//faiss:faiss_svs` | SVS를 지원하는 Faiss 라이브러리 |
| `//faiss:pyfaiss` | SVS가 없는 Python 바인딩 |
| `//faiss:pyfaiss_svs` | SVS가 있는 Python 바인딩 |

## 방법

### 왜 `demo_sift1M`인가요?

`demo_sift1M` 바이너리는 런타임에 문자열 설명에서 인덱스를 동적으로 만드는 `index_factory`를 사용하므로 비교에 사용합니다. 이는 다음을 의미합니다.

- 링커는 어떤 인덱스 구현이 사용될지 링크 시점에 판단할 수 없습니다
- 모든 인덱스 구현이 바이너리에 포함되어야 합니다
- 따라서 최악의 경우(최대) 바이너리 크기를 측정할 수 있습니다

### 빌드 명령

```bash
# Build without SVS
buck2 build @mode/opt fbcode//faiss/demos:demo_sift1M --show-full-output

# Build with SVS
buck2 build @mode/opt fbcode//faiss/demos:demo_sift1M_svs --show-full-output
```

### 크기 비교

```bash
# Check sizes
ls -lh <path_to_demo_sift1M>
ls -lh <path_to_demo_sift1M_svs>

# Verify no SVS symbols in default build
nm <path_to_demo_sift1M> | grep -i svs
```

## 결과

| 구성 | 바이너리 크기 |
|---|---|
| SVS 없음(`faiss`) | 33 MB |
| SVS 있음(`faiss_svs`) | 41 MB |
| **차이** | **8.24 MB(20% 감소)** |

## 변경된 파일

SVS를 기본 Faiss 빌드에서 분리하기 위해 다음 파일을 수정했습니다.

### `faiss/xplat.bzl`

- SVS 소스 파일과 헤더 파일을 전용 함수로 분리:
    - `svs_header_files()` - SVS 헤더 파일
    - `svs_source_files()` - SVS 소스 파일

### `faiss/BUCK`

- 기본 `faiss` 타깃에 더 이상 SVS가 포함되지 않음
- SVS를 지원하는 새 `faiss_svs` 타깃 추가
- SVS를 제외하도록 `faiss_no_multithreading`과 `faiss_omp_mock` 업데이트

### `faiss/python/defs.bzl`

- `pyfaiss_binary()` 매크로에 `with_svs` 매개변수 추가

### `faiss/python/BUCK`

- `pyfaiss_svs` 타깃 추가

### `faiss/fbcode.bzl`

- SVS 변형을 포함하도록 `pyfaiss_libraries()` 업데이트

### `faiss/tests/BUCK`

- `faiss_svs`와 `pyfaiss_svs`를 사용하도록 SVS 테스트 업데이트

### `faiss/demos/BUCK`

- 바이너리 크기 비교를 위한 `demo_sift1M_svs` 추가

## 사용법

### SVS가 필요한 사용자

`//faiss:faiss` 의존성을 `//faiss:faiss_svs`로 바꾸세요.

```python
# BUCK file
cpp_binary(
    name = "my_binary",
    srcs = ["main.cpp"],
    deps = ["//faiss:faiss_svs"],  # Use faiss_svs for SVS support
)
```

Python의 경우:

```python
python_binary(
    name = "my_script",
    srcs = ["main.py"],
    deps = ["//faiss:pyfaiss_svs"],  # Use pyfaiss_svs for SVS support
)
```

### SVS가 필요 없는 사용자

변경할 것이 없습니다. 기본 `//faiss:faiss` 타깃과 `//faiss:pyfaiss` 타깃은 이제 SVS를 자동으로 제외합니다.
