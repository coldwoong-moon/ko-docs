<!-- 원문: https://www.sbert.net/docs/package_reference/util/distributed.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# distributed

#### `all_gather` {#sentence_transformers.util.distributed.all_gather}

```python
all_gather(tensor: torch.Tensor, with_grad: bool = False) -> torch.Tensor
```

각 분산 랭크의 텐서를 리스트로 모읍니다. 로컬 랭크의 텐서에 대한 그레이디언트는 항상 유지하며, `with_grad`가 True이면 모은 텐서에 대한 그레이디언트도 유지합니다.

**매개변수**

- **`tensor`** (`torch.Tensor`): 각 랭크에서 모을 텐서입니다.
- **`with_grad`** (`bool, optional`): True이면 로컬 랭크의 텐서가 그레이디언트를 유지합니다. 기본값은 False입니다.

**반환값**

- (`torch.Tensor`): 모든 랭크에서 모은 텐서를 첫 번째 차원으로 연결한 텐서입니다. torch.distributed를 사용할 수 없거나 초기화하지 않은 경우 원래 텐서를 반환합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/distributed.py#L38-L74)

#### `all_gather_padded` {#sentence_transformers.util.distributed.all_gather_padded}

```python
all_gather_padded(
    tensor: torch.Tensor,
    mask: torch.Tensor,
    with_grad: bool = False,
) -> tuple[torch.Tensor, torch.Tensor]
```

먼저 토큰 축을 랭크 전체의 최댓값 `T`까지 패딩하여, `(B, T, D)` 토큰 임베딩 텐서와 그 `(B, T)` 마스크를 모든 랭크에서 모읍니다(all-gather).

`all_gather`는 모든 랭크가 같은 형상의 텐서를 제공해야 하지만, 다중 벡터 배치는 각 열을 랭크별 배치에서 가장 긴 `T`에 맞춰 패딩하며 이 길이는 랭크마다 다릅니다. 이 함수는 전역 최댓값 `T`를 구하고, 임베딩과 마스크를 모두 그 값까지 패딩한 다음(정렬 상태를 유지함) 모읍니다. 임베딩은 `with_grad`에 따라 모읍니다. 마스크에는 그레이디언트가 없습니다.

**매개변수**

- **`tensor`** (`torch.Tensor`):

      모을 `(B, T, D)` 토큰 임베딩입니다.

- **`mask`** (`torch.Tensor`):

      모을 `(B, T)` 마스크이며, `tensor`에 맞도록 `False`로 패딩합니다.

- **`with_grad`** (`bool, optional`): 임베딩의 그레이디언트를 유지합니다(`all_gather()` 참고).

**반환값**

- (`tuple[torch.Tensor, torch.Tensor]`): 모은 `(sum(B), T_max, D)` 임베딩과 `(sum(B), T_max)` 마스크입니다. 초기화된 프로세스 그룹이 없으면 `all_gather()`로 전달하기만 합니다(all_gather가 로컬 텐서를 반환하므로 패딩이 필요 없습니다).

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/distributed.py#L91-L120)

#### `all_gather_with_grad` {#sentence_transformers.util.distributed.all_gather_with_grad}

```python
all_gather_with_grad(tensor: torch.Tensor) -> torch.Tensor
```

각 분산 랭크의 텐서를 리스트로 모으며, 로컬 랭크의 텐서에 대한 그레이디언트를 유지합니다.

**매개변수**

- **`tensor`** (`torch.Tensor`): 각 랭크에서 모을 텐서입니다.

**반환값**

- (`torch.Tensor`): 모든 랭크에서 모은 텐서를 첫 번째 차원으로 연결한 텐서입니다. torch.distributed를 사용할 수 없거나 초기화하지 않은 경우 원래 텐서를 반환합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/distributed.py#L77-L88)

#### `distributed_evaluation` {#sentence_transformers.util.distributed.distributed_evaluation}

```python
distributed_evaluation(model: BaseModel, enabled: bool = True) -> Iterator[bool]
```

DDP 추론을 공유하고, 이 랭크가 평가기를 실행해야 하는지 여부를 생성합니다(yield).

비활성화하면 모든 랭크가 평가기를 실행합니다. 0이 아닌 랭크는 WARNING보다 낮은 수준의 로그를 표시하지 않습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/distributed.py#L195-L223)

#### `get_rank` {#sentence_transformers.util.distributed.get_rank}

```python
get_rank() -> int
```

분산 그룹에서 현재 프로세스의 랭크이며, 분산 환경이 아니면 `0`입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/distributed.py#L24-L28)

#### `get_world_size` {#sentence_transformers.util.distributed.get_world_size}

```python
get_world_size() -> int
```

분산 그룹의 프로세스 수이며, 분산 환경이 아니면 `1`입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/distributed.py#L31-L35)
