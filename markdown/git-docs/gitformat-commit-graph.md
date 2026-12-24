<!-- 원문: https://git-scm.com/docs/gitformat-commit-graph | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitformat-commit-graph(5)

## 이름

gitformat-commit-graph - Git commit-graph 형식

## 개요

```text
$GIT_DIR/objects/info/commit-graph
$GIT_DIR/objects/info/commit-graphs/*
```

## 설명

Git commit-graph는 커밋 OID 목록과 다음을 비롯한 몇 가지 관련 메타데이터를 저장합니다.

- 커밋의 세대 번호(generation number).
- 루트 트리 OID.
- 커밋 날짜.
- 커밋의 부모. 그래프 파일 안의 위치 참조로 저장됩니다.
- 요청한 경우, 커밋과 첫 번째 부모 사이에서 변경된 경로를 담은 커밋의 블룸 필터(Bloom filter).

이 위치 참조는 커밋 OID 목록 안의 배열 위치에 해당하는 부호 없는 32비트 정수로 저장됩니다. 부모를 추적하는 데 사용하는 몇 가지 특수 상수 때문에 최대 (1 &lt;&lt; 30) + (1 &lt;&lt; 29) + (1 &lt;&lt; 28) - 1개(약 18억 개)의 커밋을 저장할 수 있습니다.

## commit-graph 파일의 형식은 다음과 같습니다:

그래프에 추가 데이터를 덧붙이는 확장을 허용하기 위해, 본문을 "청크"로 구성하고 본문 시작 부분에 이진 조회 테이블을 제공합니다. 헤더에는 청크 수와 해시 유형 같은 특정 값이 들어 있습니다.

모든 다중 바이트 숫자는 네트워크 바이트 순서입니다.

### 헤더:

```text
4-byte signature:
    The signature is: {'C', 'G', 'P', 'H'}
```

```text
1-byte version number:
    Currently, the only valid version is 1.
```

```text
 1-byte Hash Version
     We infer the hash length (H) from this value:
1 => SHA-1
2 => SHA-256
     If the hash type does not match the repository's hash algorithm, the
     commit-graph file should be ignored with a warning presented to the
     user.
```

```text
1-byte number (C) of "chunks"
```

```text
1-byte number (B) of base commit-graphs
    We infer the length (H*B) of the Base Graphs chunk
    from this value.
```

### 청크 조회:

```text
(C + 1) * 12 bytes listing the table of contents for the chunks:
    First 4 bytes describe the chunk id. Value 0 is a terminating label.
    Other 8 bytes provide the byte-offset in current file for chunk to
    start. (Chunks are ordered contiguously in the file, so you can infer
    the length using the next chunk position if necessary.) Each chunk
    ID appears at most once.
```

```text
The CHUNK LOOKUP matches the table of contents from
the chunk-based file format, see linkgit:gitformat-chunk[5]
```

```text
The remaining data in the body is described one chunk at a time, and
these chunks may be given in any order. Chunks are required unless
otherwise specified.
```

### 청크 데이터:

#### OID Fanout (ID: {*O*, *I*, *D*, *F*}) (256 \* 4바이트)

```text
The ith entry, F[i], stores the number of OIDs with first
byte at most i. Thus F[255] stores the total
number of commits (N).
```

#### OID Lookup (ID: {*O*, *I*, *D*, *L*}) (N \* H바이트)

```text
The OIDs for all commits in the graph, sorted in ascending order.
```

#### Commit Data (ID: {*C*, *D*, *A*, *T* }) (N \* (H + 16)바이트)

- 처음 H바이트는 루트 트리의 OID입니다.
- 다음 8바이트는 i번째 커밋의 처음 두 부모의 위치입니다. 해당 위치에 부모가 없으면 값 0x70000000을 저장합니다. 부모가 셋 이상이면 두 번째 값의 최상위 비트가 켜지고, 나머지 비트에는 Extra Edge List 청크 안의 배열 위치를 저장합니다.
- 다음 8바이트에는 커밋의 위상 수준(세대 번호 v1)과 EPOCH 이후 초 단위의 커밋 시각을 저장합니다. 세대 번호는 처음 4바이트의 상위 30비트를 사용하고, 커밋 시각은 다음 4바이트의 32비트와 함께 최하위 바이트의 최하위 2비트를 사용하며, 이 2비트에 커밋 시각의 33번째와 34번째 비트를 저장합니다.

#### Generation Data (ID: {*G*, *D*, *A*, *2* }) (N \* 4바이트) [선택 사항]

- 이 4바이트 값 목록에는 커밋의 보정된 커밋 날짜(corrected commit date) 오프셋을 커밋 데이터 청크와 같은 순서로 저장합니다.
- 보정된 커밋 날짜 오프셋을 31비트 안에 저장할 수 없으면, 값의 최상위 비트가 켜지고 나머지 비트에는 Generation Data Overflow 청크 안에서 보정된 커밋 날짜의 위치를 저장합니다.
- Generation Data 청크는 호환되는 버전의 Git이 commit-graph 파일을 쓴 경우에만 있으며, 분할된 commit-graph 체인의 경우 최상위 레이어에도 Generation Data 청크가 있습니다.

#### Generation Data Overflow (ID: {*G*, *D*, *O*, *2* }) [선택 사항]

- 이 8바이트 값 목록에는 보정된 커밋 날짜 오프셋을 31비트 안에 저장할 수 없는 커밋의 보정된 커밋 날짜 오프셋을 저장합니다.
- Generation Data Overflow 청크는 Generation Data 청크가 있고 보정된 커밋 날짜 오프셋 중 하나 이상을 31비트 안에 저장할 수 없는 경우에만 있습니다.

#### Extra Edge List (ID: {*E*, *D*, *G*, *E*}) [선택 사항]

```text
This list of 4-byte values store the second through nth parents for
all octopus merges. The second parent value in the commit data stores
an array position within this list along with the most-significant bit
on. Starting at that array position, iterate through this list of commit
positions for the parents until reaching a value with the most-significant
bit on. The other bits correspond to the position of the last parent.
```

#### Bloom Filter Index (ID: {*B*, *I*, *D*, *X*}) (N \* 4바이트) [선택 사항]

- i번째 항목 BIDX[i]에는 사전순으로 커밋 0부터 커밋 i까지(포함)의 모든 블룸 필터의 바이트 수를 저장합니다. i번째 커밋의 블룸 필터는 BIDX[i-1]부터 BIDX[i]까지(헤더 길이를 더함)에 걸쳐 있으며, 여기서 BIDX[-1]은 0입니다.
- BDAT 청크가 없으면 BIDX 청크는 무시됩니다.

#### Bloom Filter Data (ID: {*B*, *D*, *A*, *T*}) [선택 사항]

- 부호 없는 32비트 정수 세 개로 구성된 헤더로 시작합니다.

    - 사용 중인 해시 알고리즘의 버전. 현재 값 2를 지원하며, 이는 <https://en.wikipedia.org/wiki/MurmurHash#Algorithm>에 설명된 그대로 구현한 32비트 버전의 murmur3 해시와, <https://doi.org/10.1007/978-3-540-30494-4_26> "Bloom Filters in Probabilistic Verification"에 설명된 대로 시드 값 0x293ae76f와 0x7e646e2를 사용하는 이중 해싱 기법에 해당합니다. 버전 1 블룸 필터에는 char가 부호 있는 타입이고 저장소에 &gt;= 0x80인 문자가 들어 있는 경로 이름이 있을 때 나타나는 버그가 있습니다. Git은 버전 1을 읽고 쓰는 것을 지원하지만, 이 기능은 향후 Git 버전에서 제거될 예정입니다.
    - 경로를 해시하는 횟수, 즉 파일이 커밋에 있는지를 종합적으로 결정하는 비트 위치의 수.
    - 블룸 필터에서 항목당 최소 비트 수 *b*. 필터에 *n*개의 항목이 있으면, 필터 크기는 n\*b비트를 담는 64비트 워드의 최소 개수입니다.

- 청크의 나머지 부분은 커밋들에 대해 계산된 모든 블룸 필터를 사전순으로 이어 붙인 것입니다.
- 참고: 변경 사항이 없거나 512개를 초과하는 커밋의 블룸 필터는 길이가 1이며, 각각 모든 비트가 0 또는 1로 설정됩니다.
- BDAT 청크는 BIDX가 있는 경우에만, 그리고 그 경우에는 항상 있습니다.

#### Base Graphs List (ID: {*B*, *A*, *S*, *E*}) [선택 사항]

```text
This list of H-byte hashes describe a set of B commit-graph files that
form a commit-graph chain. The graph position for the ith commit in this
file's OID Lookup chunk is equal to i plus the number of commits in all
base graphs.  If B is non-zero, this chunk must exist.
```

### 트레일러:

```text
H-byte HASH-checksum of all of the above.
```

## 역사적 참고 사항:

Generation Data(GDA2)와 Generation Data Overflow(GDO2) 청크의 청크 ID에 숫자 *2*가 있는 이유는, 이전 버전의 Git이 "GDAT"와 "GDOV"라는 ID로 이 청크들에 잘못되었을 수 있는 데이터를 썼기 때문입니다. ID를 변경함으로써, 최신 버전의 Git은 이전 청크를 조용히 무시하고 잘못된 데이터를 신뢰하지 않은 채 새 정보를 씁니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
