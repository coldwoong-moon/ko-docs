<!-- 원문: https://git-scm.com/docs/gitformat-index | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitformat-index(5)

## 이름

gitformat-index - Git 인덱스 형식

## 개요

```text
$GIT_DIR/index
```

## 설명

Git 인덱스 형식

## Git 인덱스 파일의 형식은 다음과 같습니다

```text
All binary numbers are in network byte order.
In a repository using the traditional SHA-1, checksums and object IDs
(object names) mentioned below are all computed using SHA-1.  Similarly,
in SHA-256 repositories, these values are computed using SHA-256.
Version 2 is described here unless stated otherwise.
```

- 다음으로 구성된 12바이트 헤더

    ```text
    4-byte signature:
      The signature is { 'D', 'I', 'R', 'C' } (stands for "dircache")
    ```

    ```text
    4-byte version number:
      The current supported versions are 2, 3 and 4.
    ```

    ```text
    32-bit number of index entries.
    ```

- 정렬된 여러 인덱스 항목(아래 참고).
- 확장

    ```text
    Extensions are identified by signature. Optional extensions can
    be ignored if Git does not understand them.
    ```

    ```text
    4-byte extension signature. If the first byte is 'A'..'Z' the
    extension is optional and can be ignored.
    ```

    ```text
    32-bit size of the extension
    ```

    ```text
    Extension data
    ```

- 이 체크섬 앞에 있는 인덱스 파일 내용에 대한 해시 체크섬.

## 인덱스 항목

```text
Index entries are sorted in ascending order on the name field,
interpreted as a string of unsigned bytes (i.e. memcmp() order, no
localization, no special casing of directory separator '/'). Entries
with the same name are sorted by their stage field.
```

```text
An index entry typically represents a file. However, if sparse-checkout
is enabled in cone mode (`core.sparseCheckoutCone` is enabled) and the
`extensions.sparseIndex` extension is enabled, then the index may
contain entries for directories outside of the sparse-checkout definition.
These entries have mode `040000`, include the `SKIP_WORKTREE` bit, and
the path ends in a directory separator.
```

```text
32-bit ctime seconds, the last time a file's metadata changed
  this is stat(2) data
```

```text
32-bit ctime nanosecond fractions
  this is stat(2) data
```

```text
32-bit mtime seconds, the last time a file's data changed
  this is stat(2) data
```

```text
32-bit mtime nanosecond fractions
  this is stat(2) data
```

```text
32-bit dev
  this is stat(2) data
```

```text
32-bit ino
  this is stat(2) data
```

```text
32-bit mode, split into (high to low bits)
```

```text
16-bit unused, must be zero
```

```text
4-bit object type
  valid values in binary are 1000 (regular file), 1010 (symbolic link)
  and 1110 (gitlink)
```

```text
3-bit unused, must be zero
```

```text
9-bit unix permission. Only 0755 and 0644 are valid for regular files.
Symbolic links and gitlinks have value 0 in this field.
```

```text
32-bit uid
  this is stat(2) data
```

```text
32-bit gid
  this is stat(2) data
```

```text
32-bit file size
  This is the on-disk size from stat(2), truncated to 32-bit.
```

```text
Object name for the represented object
```

```text
A 16-bit 'flags' field split into (high to low bits)
```

```text
1-bit assume-valid flag
```

```text
1-bit extended flag (must be zero in version 2)
```

```text
2-bit stage (during merge)
```

```text
12-bit name length if the length is less than 0xFFF; otherwise 0xFFF
is stored in this field.
```

```text
(Version 3 or later) A 16-bit field, only applicable if the
"extended flag" above is 1, split into (high to low bits).
```

```text
1-bit reserved for future
```

```text
1-bit skip-worktree flag (used by sparse checkout)
```

```text
1-bit intent-to-add flag (used by "git add -N")
```

```text
13-bit unused, must be zero
```

```text
Entry path name (variable length) relative to top level directory
  (without leading slash). '/' is used as path separator. The special
  path components ".", ".." and ".git" (without quotes) are disallowed.
  Trailing slash is also disallowed.
```

```text
The exact encoding is undefined, but the '.' and '/' characters
are encoded in 7-bit ASCII and the encoding cannot contain a NUL
byte (iow, this is a UNIX pathname).
```

```text
(Version 4) In version 4, the entry path name is prefix-compressed
  relative to the path name for the previous entry (the very first
  entry is encoded as if the path name for the previous entry is an
  empty string).  At the beginning of an entry, an integer N in the
  variable width encoding (the same encoding as the offset is encoded
  for OFS_DELTA pack entries; see linkgit:gitformat-pack[5]) is stored, followed
  by a NUL-terminated string S.  Removing N bytes from the end of the
  path name for the previous entry, and replacing it with the string S
  yields the path name for this entry.
```

```text
1-8 nul bytes as necessary to pad the entry to a multiple of eight bytes
while keeping the name NUL-terminated.
```

```text
(Version 4) In version 4, the padding after the pathname does not
exist.
```

```text
Interpretation of index entries in split index mode is completely
different. See below for details.
```

## 확장

### 캐시 트리

```text
Since the index does not record entries for directories, the cache
entries cannot describe tree objects that already exist in the object
database for regions of the index that are unchanged from an existing
commit. The cache tree extension stores a recursive tree structure that
describes the trees that already exist and completely match sections of
the cache entries. This speeds up tree object generation from the index
for a new commit by only computing the trees that are "new" to that
commit. It also assists when comparing the index to another tree, such
as `HEAD^{tree}`, since sections of the index can be skipped when a tree
comparison demonstrates equality.
```

```text
The recursive tree structure uses nodes that store a number of cache
entries, a list of subnodes, and an object ID (OID). The OID references
the existing tree for that node, if it is known to exist. The subnodes
correspond to subdirectories that themselves have cache tree nodes. The
number of cache entries corresponds to the number of cache entries in
the index that describe paths within that tree's directory.
```

```text
The extension tracks the full directory structure in the cache tree
extension, but this is generally smaller than the full cache entry list.
```

```text
When a path is updated in index, Git invalidates all nodes of the
recursive cache tree corresponding to the parent directories of that
path. We store these tree nodes as being "invalid" by using "-1" as the
number of cache entries. Invalid nodes still store a span of index
entries, allowing Git to focus its efforts when reconstructing a full
cache tree.
```

```text
The signature for this extension is { 'T', 'R', 'E', 'E' }.
```

```text
A series of entries fill the entire extension; each of which
consists of:
```

- NUL로 끝나는 경로 구성 요소(부모 디렉터리 기준)
- 이 항목이 나타내는 트리가 포함하는 인덱스 항목 수를 나타내는 ASCII 10진수(entry_count)
- 공백(ASCII 32)
- 이 트리가 가진 하위 트리의 수를 나타내는 ASCII 10진수
- 줄바꿈(ASCII 10)
- 인덱스의 이 구간을 트리로 쓸 때 만들어지는 객체의 객체 이름

    ```text
    An entry can be in an invalidated state and is represented by having
    a negative number in the entry_count field. In this case, there is no
    object name and the next entry starts immediately after the newline.
    When writing an invalid entry, -1 should always be used as entry_count.
    ```

    ```text
    The entries are written out in the top-down, depth-first order.  The
    first entry represents the root level of the repository, followed by the
    first subtree--let's call this A--of the root level (with its name
    relative to the root level), followed by the first subtree of A (with
    its name relative to A), and so on. The specified number of subtrees
    indicates when the current level of the recursive stack is complete.
    ```

### 해결 취소(Resolve undo)

```text
A conflict is represented in the index as a set of higher stage entries.
When a conflict is resolved (e.g. with "git add path"), these higher
stage entries will be removed and a stage-0 entry with proper resolution
is added.
```

```text
When these higher stage entries are removed, they are saved in the
resolve undo extension, so that conflicts can be recreated (e.g. with
"git checkout -m"), in case users want to redo a conflict resolution
from scratch.
```

```text
The signature for this extension is { 'R', 'E', 'U', 'C' }.
```

```text
A series of entries fill the entire extension; each of which
consists of:
```

- 항목이 기술하는, NUL로 끝나는 경로 이름(저장소의 루트 기준, 즉 전체 경로 이름)
- NUL로 끝나는 ASCII 8진수 세 개. 스테이지 1부터 3까지 항목의 모드입니다(없는 스테이지는 이 필드에서 "0"으로 나타냄).
- 스테이지 1부터 3까지 항목의 객체 이름 최대 세 개(없는 스테이지에는 아무것도 쓰지 않음)

### 분할 인덱스

```text
In split index mode, the majority of index entries could be stored
in a separate file. This extension records the changes to be made on
top of that to produce the final index.
```

```text
The signature for this extension is { 'l', 'i', 'n', 'k' }.
```

```text
The extension consists of:
```

- 공유 인덱스 파일의 해시. 공유 인덱스 파일의 경로는 $GIT_DIR/sharedindex.&lt;hash&gt;입니다. 모든 비트가 0이면 인덱스에 공유 인덱스 파일이 필요하지 않습니다.
- ewah로 인코딩된 삭제 비트맵. 각 비트는 공유 인덱스의 항목 하나를 나타냅니다. 비트가 설정되어 있으면 공유 인덱스에서 해당 항목이 최종 인덱스에서 제거됩니다. 삭제 작업은 인덱스 항목의 위치를 바꾸지만 교체 단계에서는 원래 위치가 필요하므로, 항목을 제거 대상으로 표시만 해 두고 교체 후에 한꺼번에 삭제하는 것이 가장 좋다는 점에 유의하세요.
- ewah로 인코딩된 교체 비트맵. 각 비트는 공유 인덱스의 항목 하나를 나타냅니다. 비트가 설정되어 있으면 공유 인덱스에서 해당 항목이 이 인덱스 파일의 항목으로 교체됩니다. 교체된 모든 항목은 이 인덱스에 정렬된 순서로 저장됩니다. 교체 비트맵의 첫 번째 "1" 비트는 첫 번째 인덱스 항목에, 두 번째 "1" 비트는 두 번째 항목에 대응하는 식입니다. 교체된 항목은 공간을 절약하기 위해 경로 이름이 비어 있을 수 있습니다.

    ```text
    The remaining index entries after replaced ones will be added to the
    final index. These added entries are also sorted by entry name then
    stage.
    ```

## 추적되지 않는 파일 캐시

```text
Untracked cache saves the untracked file list and necessary data to
verify the cache. The signature for this extension is { 'U', 'N',
'T', 'R' }.
```

```text
The extension starts with
```

- NUL로 끝나는 문자열의 시퀀스. 앞에 가변 폭 인코딩으로 된 시퀀스 크기가 옵니다. 각 문자열은 캐시를 사용할 수 있는 환경을 기술합니다.
- $GIT_COMMON_DIR/info/exclude의 stat 데이터. "인덱스 항목" 절의 ctime 필드부터 "file size"까지를 참고하세요.
- core.excludesFile의 stat 데이터
- 32비트 dir_flags(struct dir_struct 참고)
- $GIT_COMMON_DIR/info/exclude의 해시. 널 해시는 파일이 없음을 뜻합니다.
- core.excludesFile의 해시. 널 해시는 파일이 없음을 뜻합니다.
- 디렉터리별 제외 파일 이름을 나타내는, NUL로 끝나는 문자열. 보통 ".gitignore"입니다.
- 뒤따르는 디렉터리 블록의 수(가변 폭 인코딩). 이 수가 0이면 확장은 여기서 뒤따르는 NUL과 함께 끝납니다.
- 깊이 우선 탐색 순서로 된 여러 디렉터리 블록. 각각 다음으로 구성됩니다.
- 추적되지 않는 항목의 수(가변 폭 인코딩).
- 하위 디렉터리 블록의 수(가변 폭 인코딩).
- NUL로 끝나는 디렉터리 이름.
- NUL로 끝나는 여러 추적되지 않는 파일/디렉터리 이름.

각 디렉터리 블록의 나머지 데이터는 유형별로 묶입니다.

- ewah 비트맵. n번째 비트는 n번째 디렉터리에 유효한 추적되지 않는 파일 캐시 항목이 있는지 표시합니다.
- ewah 비트맵. n번째 비트는 n번째 디렉터리에 대한 read_directory_recursive()의 "check-only" 비트를 기록합니다.
- ewah 비트맵. n번째 비트는 n번째 디렉터리의 해시와 stat 데이터가 유효하고 다음 데이터에 존재하는지 나타냅니다.
- stat 데이터의 배열. n번째 데이터는 이전 ewah 비트맵의 n번째 "1" 비트에 대응합니다.
- 해시의 배열. n번째 해시는 이전 ewah 비트맵의 n번째 "1" 비트에 대응합니다.
- NUL 하나.

## 파일 시스템 모니터 캐시

```text
The file system monitor cache tracks files for which the core.fsmonitor
hook has told us about changes.  The signature for this extension is
{ 'F', 'S', 'M', 'N' }.
```

```text
The extension starts with
```

- 32비트 버전 번호: 현재 지원되는 버전은 1과 2입니다.
- (버전 1) 64비트 시각: 확장 데이터는 주어진 시각까지의 모든 변경 사항을 반영하며, 이 시각은 1970년 1월 1일 자정 이후 경과한 나노초로 저장됩니다.
- (버전 2) 널로 끝나는 문자열: 파일 시스템 모니터 애플리케이션이 정의하는 불투명 토큰입니다. 확장 데이터는 그 토큰을 기준으로 한 모든 변경 사항을 반영합니다.
- 32비트 비트맵 크기: CE_FSMONITOR_VALID 비트맵의 크기.
- ewah 비트맵. n번째 비트는 n번째 인덱스 항목이 CE_FSMONITOR_VALID가 아닌지를 나타냅니다.

## 인덱스 항목의 끝

```text
The End of Index Entry (EOIE) is used to locate the end of the variable
length index entries and the beginning of the extensions. Code can take
advantage of this to quickly locate the index extensions without having
to parse through all of the index entries.
```

```text
Because it must be able to be loaded before the variable length cache
entries and other index extensions, this extension must be written last.
The signature for this extension is { 'E', 'O', 'I', 'E' }.
```

```text
The extension consists of:
```

- 인덱스 항목의 끝까지의 32비트 오프셋
- 확장 유형과 그 크기(내용은 제외)에 대한 해시. 예를 들어 길이가 N바이트인 "TREE" 확장, 길이가 M바이트인 "REUC" 확장이 있고 그 뒤에 "EOIE"가 오면 해시는 다음과 같습니다.

    ```text
    Hash("TREE" + <binary-representation-of-N> +
    	"REUC" + <binary-representation-of-M>)
    ```

## 인덱스 항목 오프셋 테이블

```text
The Index Entry Offset Table (IEOT) is used to help address the CPU
cost of loading the index by enabling multi-threading the process of
converting cache entries from the on-disk format to the in-memory format.
The signature for this extension is { 'I', 'E', 'O', 'T' }.
```

```text
The extension consists of:
```

- 32비트 버전(현재 1)
- 각각 다음으로 구성된 여러 인덱스 오프셋 항목:
- 파일 시작부터 이 항목 블록의 첫 번째 캐시 항목까지의 32비트 오프셋.
- 이 블록에 있는 캐시 항목의 32비트 개수

## 희소 디렉터리 항목

```text
When using sparse-checkout in cone mode, some entire directories within
the index can be summarized by pointing to a tree object instead of the
entire expanded list of paths within that tree. An index containing such
entries is a "sparse index". Index format versions 4 and less were not
implemented with such entries in mind. Thus, for these versions, an
index containing sparse directory entries will include this extension
with signature { 's', 'd', 'i', 'r' }. Like the split-index extension,
tools should avoid interacting with a sparse index unless they understand
this extension.
```

## GIT

[git(1)](git.md) 모음의 일부입니다.
