<!-- 원문: https://git-scm.com/docs/gitformat-chunk | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitformat-chunk(5)

## 이름

gitformat-chunk - 청크 기반 파일 형식

## 개요

[gitformat-commit-graph(5)](gitformat-commit-graph.md)와 "MIDX" 형식에서 사용됩니다([gitformat-pack(5)](gitformat-pack.md)의 팩 형식 문서 참고).

## 설명

Git의 일부 파일 형식은 파일의 섹션을 기술하기 위해 "청크(chunk)"라는 공통 개념을 사용합니다. 이렇게 하면 작은 "목차"를 훑어 나머지 데이터를 찾음으로써 큰 파일에 구조적으로 접근할 수 있습니다. 이 공통 형식은 `commit-graph`와 `multi-pack-index` 파일에서 사용됩니다. 이들이 구조화된 데이터를 기술하기 위해 청크를 사용하는 방식은 [gitformat-pack(5)](gitformat-pack.md)의 `multi-pack-index` 형식과 [gitformat-commit-graph(5)](gitformat-commit-graph.md)의 `commit-graph` 형식을 참고하세요.

청크 기반 파일 형식은 해당 형식에 고유한 헤더 정보로 시작합니다. 이 헤더에는 파일 유형, 형식 버전, 파일에 있는 청크 수를 식별할 수 있는 충분한 정보가 들어 있어야 합니다. 이 정보로부터 청크 기반 영역의 시작 위치를 알아낼 수 있습니다.

청크 기반 영역은 각 청크가 어디서 시작하고 끝나는지 기술하는 목차로 시작합니다. 목차는 각각 12바이트인 (C+1)개의 행으로 구성되며, 여기서 C는 청크 수입니다. 다음 표를 살펴보세요.

```text
| Chunk ID (4 bytes) | Chunk Offset (8 bytes) |
|--------------------|------------------------|
| ID[0]              | OFFSET[0]              |
| ...                | ...                    |
| ID[C]              | OFFSET[C]              |
| 0x0000             | OFFSET[C+1]            |
```

각 행은 4바이트 청크 식별자(ID)와 8바이트 오프셋으로 구성됩니다. 각 정수는 네트워크 바이트 순서로 저장됩니다.

청크 식별자 `ID[i]`는 이 파일 안에서 `OFFSET[i]` (포함)부터 `OFFSET[i+1]` (제외)까지 저장된 데이터의 레이블입니다. 따라서 크기로 보면 `i`\`th `청크의 크기는 다음 둘의 차이와 같습니다` \`OFFSET[`i+1`] 및 `OFFSET[i]`. 이를 위해서는 청크 데이터가 목차와 같은 순서로 연속해서 나타나야 합니다.

목차의 마지막 항목은 0바이트 네 개여야 합니다. 이는 목차가 끝남을 확인해 주고 청크 기반 데이터의 끝 오프셋을 제공합니다.

참고: 청크 기반 형식은 `OFFSET[C+1]` 다음에 *최소한* 후행 해시가 파일에 들어 있을 것으로 기대합니다.

청크 기반 파일 형식을 다루는 함수는 `chunk-format.h`에 선언되어 있습니다. 이 메서드들을 사용하면 새 파일 형식을 만들 때 개발자에게 도움이 되는 추가 검사가 제공됩니다.

## 청크 기반 파일 형식 쓰기

청크 기반 파일 형식을 쓰려면 `init_chunkfile`()을 호출하면서 `struct hashfile` 포인터를 전달하여 `struct chunkfile`을 만듭니다. 청크 기반 형식이 시작되기 전에 파일 형식을 식별할 수 있도록 `hashfile`을 열고 헤더 정보를 쓰는 것은 호출자의 책임입니다.

그런 다음 쓰려는 각 청크에 대해 `add_chunk`()를 호출합니다. 그러면 쓸 각 청크의 순서와 크기에 대한 정보가 `chunkfile`에 채워집니다. 요청 시 청크 데이터 쓰기를 수행할 `chunk_write_fn` 함수 포인터를 제공합니다.

`write_chunkfile`()을 호출하여 목차를 `hashfile`에 쓰고 이어서 각 청크를 씁니다. 이때 각 청크가 예상한 양의 데이터를 썼는지 확인하므로 목차가 올바르게 됩니다.

마지막으로 `free_chunkfile`()을 호출하여 `struct chunkfile` 데이터를 정리합니다. 후행 해시를 쓰고 파일을 닫아 `hashfile`을 마무리하는 것은 호출자의 책임입니다.

## 청크 기반 파일 형식 읽기

청크 기반 파일 형식을 읽으려면 파일을 메모리 매핑된 영역으로 열어야 합니다. chunk-format API는 전체 파일이 연속된 메모리 영역으로 매핑되어 있을 것으로 기대합니다.

`init_chunkfile`(`NULL`)로 `struct chunkfile` 포인터를 초기화합니다.

청크 수를 포함한 헤더 정보를 파일 시작 부분에서 읽은 후, `read_table_of_contents`()를 호출하여 청크 목록과 각각의 오프셋, 크기로 `struct chunkfile`을 채웁니다.

`pair_chunk`() 또는 `read_chunk`()를 사용하여 각 청크의 데이터 정보를 추출합니다.

- `pair_chunk`()는 주어진 포인터에 메모리 매핑된 파일에서 해당 청크의 오프셋에 대응하는 위치를 할당합니다. 청크가 없으면 포인터를 수정하지 않습니다.
- `read_chunk`()는 `chunk_read_fn` 함수 포인터를 받아 적절한 초기 포인터와 크기 정보로 호출합니다. 청크가 없으면 함수를 호출하지 않습니다. 즉시 파싱해야 하거나 청크 크기에 따라 로직을 실행해야 할 때 이 메서드로 청크를 읽으세요.

이 메서드들을 호출한 후 `free_chunkfile`()을 호출하여 `struct chunkfile` 데이터를 정리합니다. 이렇게 해도 메모리 매핑된 영역은 닫히지 않습니다. 영역을 가리키는 포인터가 필요한 동안은 호출자가 그 데이터를 소유해야 합니다.

## 예제

다음 파일 형식은 chunk-format API를 사용하며, 앞으로 만들 형식의 예로 사용할 수 있습니다.

- **commit-graph:** chunk-format API를 사용하여 [gitformat-commit-graph(5)](gitformat-commit-graph.md)의 commit-graph 파일 형식에 문서화된 commit-graph 파일 형식을 쓰고 파싱하는 방법은 `commit-graph.c`의 `write_commit_graph_file`()과 `commit_graph_parse`()를 참고하세요.
- **multi-pack-index:** chunk-format API를 사용하여 [gitformat-pack(5)](gitformat-pack.md)의 multi-pack-index 파일 형식 절에 문서화된 multi-pack-index 파일 형식을 쓰고 파싱하는 방법은 `midx.c`의 `write_midx_internal`()과 `load_multi_pack_index`()를 참고하세요.

## GIT

[git(1)](git.md) 모음의 일부입니다.
