<!-- 원문: https://git-scm.com/docs/gitformat-pack | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitformat-pack(5)

## 이름

gitformat-pack - Git 팩 형식

## 개요

```text
$GIT_DIR/objects/pack/pack-.{pack,idx}
$GIT_DIR/objects/pack/pack-.rev
$GIT_DIR/objects/pack/pack-*.mtimes
$GIT_DIR/objects/pack/multi-pack-index
```

## 설명

Git 팩 형식은 Git이 저장소의 주요 데이터 대부분을 저장하는 방식입니다. 저장소의 수명 동안 느슨한 객체(있는 경우)와 작은 팩이 더 큰 팩으로 통합됩니다. [git-gc(1)](git-gc.md)와 [git-pack-objects(1)](git-pack-objects.md)를 참고하세요.

팩 형식은 네트워크 전송에도 사용되며(예: [gitprotocol-v2(5)](gitprotocol-v2.md) 참고), [gitformat-bundle(5)](gitformat-bundle.md)의 경우처럼 다른 컨테이너 형식의 일부이기도 합니다.

## 체크섬과 객체 ID

전통적인 SHA-1을 사용하는 저장소에서는 아래에 언급하는 팩 체크섬, 인덱스 체크섬, 객체 ID(객체 이름)를 모두 SHA-1로 계산합니다. 마찬가지로 SHA-256 저장소에서는 이 값들을 SHA-256으로 계산합니다.

CRC32 체크섬은 항상 패킹된 객체 전체에 대해 계산합니다. 여기에는 헤더(n바이트 타입과 길이), 있는 경우 기반 객체의 이름이나 오프셋, 그리고 압축된 객체 전체가 포함됩니다. 사용하는 CRC32 알고리즘은 zlib의 알고리즘입니다.

## pack-\*.pack 파일의 형식은 다음과 같습니다:

- 시작 부분에 헤더가 있으며 다음으로 구성됩니다.

    ```text
    4-byte signature:
        The signature is: {'P', 'A', 'C', 'K'}
    ```

    ```text
       4-byte version number (network byte order):
    Git currently accepts version number 2 or 3 but
           generates version 2 only.
    ```

    ```text
    4-byte number of objects contained in the pack (network byte order)
    ```

    ```text
    Observation: we cannot have more than 4G versions ;-) and
    more than 4G objects in a pack.
    ```

- 헤더 다음에는 여러 객체 항목이 오며, 각각은 다음과 같습니다.

    ```text
    (undeltified representation)
    n-byte type and length (3-bit type, (n-1)*7+4-bit length)
    compressed data
    ```

    ```text
       (deltified representation)
       n-byte type and length (3-bit type, (n-1)*7+4-bit length)
       base object name if OBJ_REF_DELTA or a negative relative
    offset from the delta object's position in the pack if this
    is an OBJ_OFS_DELTA object
       compressed delta data
    ```

    ```text
    Observation: the length of each object is encoded in a variable
    length format and is not constrained to 32-bit or anything.
    ```

- 트레일러에는 위의 모든 내용에 대한 팩 체크섬이 기록됩니다.

### 객체 타입

유효한 객체 타입은 다음과 같습니다.

- OBJ_COMMIT (1)
- OBJ_TREE (2)
- OBJ_BLOB (3)
- OBJ_TAG (4)
- OBJ_OFS_DELTA (6)
- OBJ_REF_DELTA (7)

타입 5는 향후 확장을 위해 예약되어 있습니다. 타입 0은 유효하지 않습니다.

### 객체 인코딩

느슨한 객체와 달리 패킹된 객체에는 타입, 크기, NUL 바이트가 들어 있는 접두부가 없습니다. 데이터 앞에 붙는 n바이트 타입과 길이로 알아낼 수 있어 필요하지 않으므로, 압축되고 델타화된 데이터에서 생략됩니다.

객체 ID를 계산할 때는 필요에 따라 타입과 길이에서 이 접두부를 재구성하여 여전히 사용합니다.

### 크기 인코딩

이 문서에서는 음이 아닌 정수에 다음과 같은 "크기 인코딩"을 사용합니다. 각 바이트에서 하위 7비트를 사용하여 결과 정수를 만듭니다. 최상위 비트가 1인 동안 이 과정이 계속되며, MSB가 0인 바이트가 마지막 7비트를 제공합니다. 7비트 청크들을 이어 붙입니다. 뒤에 오는 값이 더 상위 자리입니다.

이 크기 인코딩을 역시 이 문서에서 사용하는 "오프셋 인코딩"과 혼동해서는 안 됩니다.

팩에서 델타화되지 않은 객체의 크기를 인코딩할 때, 크기는 압축되지 않은 원시 객체의 크기입니다. 델타화된 객체의 경우 압축되지 않은 델타의 크기입니다. 기반 객체의 이름이나 오프셋은 크기 계산에 포함되지 않습니다.

### 델타화된 표현

개념적으로 객체 타입은 커밋, 트리, 태그, 블롭의 네 가지뿐입니다. 하지만 공간을 절약하기 위해 객체를 다른 "기반(base)" 객체의 "델타"로 저장할 수 있습니다. 이런 표현에는 ofs-delta와 ref-delta라는 새 타입이 할당되며, 팩 파일에서만 유효합니다.

ofs-delta와 ref-delta는 모두 객체를 재구성하기 위해 다른 객체(*기반 객체*라고 함)에 적용할 "델타"를 저장합니다. 둘의 차이는, ref-delta는 기반 객체 이름을 직접 인코딩한다는 것입니다. 기반 객체가 같은 팩에 있으면 ofs-delta는 대신 팩에서 기반 객체의 오프셋을 인코딩합니다.

기반 객체가 같은 팩에 있으면 기반 객체도 델타화될 수 있습니다. ref-delta는 팩 외부의 객체를 가리킬 수도 있습니다(이른바 "얇은 팩(thin pack)"). 하지만 디스크에 저장할 때는 순환 의존성을 피하기 위해 팩이 자체적으로 완결되어야 합니다.

델타 데이터는 기반 객체의 크기와 재구성할 객체의 크기로 시작합니다. 이 크기들은 위의 크기 인코딩으로 인코딩됩니다. 델타 데이터의 나머지 부분은 기반 객체에서 객체를 재구성하는 명령어(instruction)의 시퀀스입니다. 기반 객체가 델타화되어 있으면 먼저 표준 형식으로 변환해야 합니다. 각 명령어는 대상 객체가 완성될 때까지 데이터를 계속 덧붙입니다. 지금까지 지원되는 명령어는 두 가지로, 하나는 원본 객체에서 바이트 범위를 복사하는 것이고 다른 하나는 명령어 자체에 포함된 새 데이터를 삽입하는 것입니다.

각 명령어의 길이는 가변적입니다. 명령어 유형은 첫 번째 옥텟의 일곱 번째 비트로 결정됩니다. 다음 다이어그램은 RFC 1951(Deflate 압축 데이터 형식)의 규칙을 따릅니다.

#### 기반 객체에서 복사하는 명령어

```text
+----------+---------+---------+---------+---------+-------+-------+-------+
| 1xxxxxxx | offset1 | offset2 | offset3 | offset4 | size1 | size2 | size3 |
+----------+---------+---------+---------+---------+-------+-------+-------+
```

원본 객체에서 바이트 범위를 복사하는 명령어 형식입니다. 복사를 시작할 오프셋과 복사할 바이트 수를 인코딩합니다. 오프셋과 크기는 리틀 엔디언 순서입니다.

모든 오프셋 바이트와 크기 바이트는 선택 사항입니다. 작은 오프셋이나 크기를 인코딩할 때 명령어 크기를 줄이기 위한 것입니다. 첫 번째 옥텟의 처음 7비트가 다음 일곱 옥텟 중 어느 것이 있는지 결정합니다. 비트 0이 설정되어 있으면 offset1이 있고, 비트 1이 설정되어 있으면 offset2가 있는 식입니다.

더 간결한 명령어라고 해서 오프셋과 크기의 인코딩이 바뀌지는 않는다는 점에 유의하세요. 예를 들어 아래처럼 offset2만 생략되면 offset3에는 여전히 비트 16-23이 들어 있습니다. offset1 바로 옆에 있더라도 offset2가 되어 비트 8-15를 담지는 않습니다.

```text
+----------+---------+---------+
| 10000101 | offset1 | offset3 |
+----------+---------+---------+
```

가장 간결한 형태에서 이 명령어는 오프셋과 크기가 모두 생략되어 한 바이트(0x80)만 차지하며, 이때 둘 다 기본값 0을 갖습니다. 또 다른 예외가 있는데, 크기 0은 자동으로 0x10000으로 변환됩니다.

#### 새 데이터를 추가하는 명령어

```text
+----------+============+
| 0xxxxxxx |    data    |
+----------+============+
```

기반 객체 없이 대상 객체를 구성하는 명령어입니다. 뒤따르는 데이터가 대상 객체에 덧붙습니다. 첫 번째 옥텟의 처음 7비트가 데이터의 바이트 크기를 결정합니다. 크기는 0이 아니어야 합니다.

#### 예약된 명령어

```text
+----------+============
| 00000000 |
+----------+============
```

향후 확장을 위해 예약된 명령어입니다.

## 원래(버전 1) pack-\*.idx 파일의 형식은 다음과 같습니다:

- 헤더는 네트워크 바이트 순서의 4바이트 정수 256개로 구성됩니다. 이 테이블의 N번째 항목에는 해당 팩에서 객체 이름의 첫 바이트가 N 이하인 객체의 수를 기록합니다. 이를 *1단계 팬아웃(first-level fan-out)* 테이블이라고 합니다.
- 헤더 다음에는 정렬된 24바이트 항목이 팩의 객체당 하나씩 옵니다. 각 항목은 다음과 같습니다.

    ```text
    4-byte network byte order integer, recording where the
    object is stored in the packfile as the offset from the
    beginning.
    ```

    ```text
    one object name of the appropriate size.
    ```

- 파일은 트레일러로 끝납니다.

    ```text
    A copy of the pack checksum at the end of the corresponding
    packfile.
    ```

    ```text
    Index checksum of all of the above.
    ```

팩 Idx 파일:

```text
	--  +--------------------------------+
fanout	    | fanout[0] = 2 (for example)    |-.
table	    +--------------------------------+ |
	    | fanout[1]                      | |
	    +--------------------------------+ |
	    | fanout[2]                      | |
	    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ |
	    | fanout[255] = total objects    |---.
	--  +--------------------------------+ | |
main	    | offset                         | | |
index	    | object name 00XXXXXXXXXXXXXXXX | | |
table	    +--------------------------------+ | |
	    | offset                         | | |
	    | object name 00XXXXXXXXXXXXXXXX | | |
	    +--------------------------------+<+ |
	  .-| offset                         |   |
	  | | object name 01XXXXXXXXXXXXXXXX |   |
	  | +--------------------------------+   |
	  | | offset                         |   |
	  | | object name 01XXXXXXXXXXXXXXXX |   |
	  | ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~   |
	  | | offset                         |   |
	  | | object name FFXXXXXXXXXXXXXXXX |   |
	--| +--------------------------------+<--+
trailer	  | | packfile checksum              |
	  | +--------------------------------+
	  | | idxfile checksum               |
	  | +--------------------------------+
          .-------.
                  |
Pack file entry: <+
```

```text
    packed object header:
1-byte size extension bit (MSB)
       type (next 3 bit)
       size0 (lower 4-bit)
       n-byte sizeN (as long as MSB is set, each 7-bit)
	size0..sizeN form 4+7+7+..+7 bit integer, size0
	is the least significant part, and sizeN is the
	most significant part.
    packed object data:
       If it is not DELTA, then deflated bytes (the size above
	is the size before compression).
If it is REF_DELTA, then
  base object name (the size above is the
	size of the delta data that follows).
         delta data, deflated.
If it is OFS_DELTA, then
  n-byte offset (see below) interpreted as a negative
	offset from the type-byte of the header of the
	ofs-delta entry (the size above is the size of
	the delta data that follows).
  delta data, deflated.
```

```text
  offset encoding:
n bytes with MSB set in all but the last one.
The offset is then the number constructed by
concatenating the lower 7 bit of each byte, and
for n >= 2 adding 2^7 + 2^14 + ... + 2^(7*(n-1))
to the result.
```

## 버전 2 pack-\*.idx 파일은 4 GiB보다 큰 팩을 지원하며

```text
have some other reorganizations.  They have the format:
```

- fanout[0] 값으로는 비현실적인 4바이트 매직 넘버 *\\377tOc*.
- 4바이트 버전 번호(= 2)
- v1과 똑같은 256개 항목의 팬아웃 테이블.
- 정렬된 객체 이름의 테이블. 특정 객체 이름을 이진 탐색할 때 캐시 사용량을 줄이기 위해 오프셋 값 없이 함께 묶여 있습니다.
- 패킹된 객체 데이터의 4바이트 CRC32 값 테이블. v2에서 새로 추가되었으며, 다시 패킹하는 동안 데이터 손상을 놓치지 않고 압축된 데이터를 팩에서 팩으로 직접 복사할 수 있게 합니다.
- (네트워크 바이트 순서로 된) 4바이트 오프셋 값의 테이블. 보통 31비트 팩 파일 오프셋이지만, 큰 오프셋은 msbit를 설정한 채 다음 테이블의 인덱스로 인코딩됩니다.
- 8바이트 오프셋 항목의 테이블(2 GiB보다 작은 팩 파일에서는 비어 있음). 팩 파일은 많이 사용되는 객체가 앞쪽에 오도록 구성되므로, 대부분의 객체 참조는 이 테이블을 참조할 필요가 없습니다.
- v1 팩 파일과 같은 트레일러:

    ```text
    A copy of the pack checksum at the end of the
    corresponding packfile.
    ```

    ```text
    Index checksum of all of the above.
    ```

## pack-\*.rev 파일의 형식은 다음과 같습니다:

- 4바이트 매직 넘버 *0x52494458*(*RIDX*).
- 4바이트 버전 식별자(= 1).
- 4바이트 해시 함수 식별자(SHA-1은 = 1, SHA-256은 2).
- 인덱스 위치의 테이블(패킹된 객체당 하나, 총 num_objects개, 각각 네트워크 순서의 4바이트 부호 없는 정수). 팩 파일에서의 해당 오프셋을 기준으로 정렬됩니다.
- 다음을 담은 트레일러:

    ```text
    checksum of the corresponding packfile, and
    ```

    ```text
    a checksum of all of the above.
    ```

모든 4바이트 숫자는 네트워크 순서입니다.

## pack-\*.mtimes 파일의 형식은 다음과 같습니다:

모든 4바이트 숫자는 네트워크 바이트 순서입니다.

- 4바이트 매직 넘버 *0x4d544d45*(*MTME*).
- 4바이트 버전 식별자(= 1).
- 4바이트 해시 함수 식별자(SHA-1은 = 1, SHA-256은 2).
- 4바이트 부호 없는 정수의 테이블. i번째 값은 해당 팩에서 사전순(인덱스 순)으로 i번째 객체의 수정 시각(mtime)입니다. mtime은 표준 epoch 초를 셉니다.
- 해당 팩 파일의 체크섬과 위의 모든 내용에 대한 체크섬(각각의 길이는 지정된 해시 함수에 따름)을 담은 트레일러.

## multi-pack-index(MIDX) 파일의 형식은 다음과 같습니다:

multi-pack-index 파일은 여러 팩 파일과 느슨한 객체를 참조합니다.

MIDX에 추가 데이터를 덧붙이는 확장을 허용하기 위해, 본문을 "청크"로 구성하고 본문 시작 부분에 조회 테이블을 제공합니다. 헤더에는 팩의 수, 기반 MIDX 파일의 수, 해시 길이와 유형 같은 특정 길이 값이 들어 있습니다.

모든 4바이트 숫자는 네트워크 순서입니다.

헤더:

```text
4-byte signature:
    The signature is: {'M', 'I', 'D', 'X'}
```

```text
1-byte version number:
    Git writes the version specified by the "midx.version"
    configuration option, which defaults to 2. It recognizes
    both versions 1 and 2.
```

```text
1-byte Object Id Version
    We infer the length of object IDs (OIDs) from this value:
	1 => SHA-1
	2 => SHA-256
    If the hash type does not match the repository's hash algorithm,
    the multi-pack-index file should be ignored with a warning
    presented to the user.
```

```text
1-byte number of "chunks"
```

```text
1-byte number of base multi-pack-index files:
    This value is currently always zero.
```

```text
4-byte number of pack files
```

청크 조회:

```text
(C + 1) * 12 bytes providing the chunk offsets:
    First 4 bytes describe chunk id. Value 0 is a terminating label.
    Other 8 bytes provide offset in current file for chunk to start.
    (Chunks are provided in file-order, so you can infer the length
    using the next chunk position if necessary.)
```

```text
The CHUNK LOOKUP matches the table of contents from
the chunk-based file format, see linkgit:gitformat-chunk[5].
```

```text
The remaining data in the body is described one chunk at a time, and
these chunks may be given in any order. Chunks are required unless
otherwise specified.
```

청크 데이터:

```text
Packfile Names (ID: {'P', 'N', 'A', 'M'})
    Store the names of packfiles as a sequence of NUL-terminated
    strings. There is no extra padding between the filenames,
    and they are listed in lexicographic order. The chunk itself
    is padded at the end with between 0 and 3 NUL bytes to make the
    chunk size a multiple of 4 bytes. Version 1 MIDXs are required to
    list their packs in lexicographic order, but version 2 MIDXs may
    list their packs in any arbitrary order.
```

```text
Bitmapped Packfiles (ID: {'B', 'T', 'M', 'P'})
    Stores a table of two 4-byte unsigned integers in network order.
    Each table entry corresponds to a single pack (in the order that
    they appear above in the `PNAM` chunk). The values for each table
    entry are as follows:
    - The first bit position (in pseudo-pack order, see below) to
      contain an object from that pack.
    - The number of bits whose objects are selected from that pack.
```

```text
OID Fanout (ID: {'O', 'I', 'D', 'F'})
    The ith entry, F[i], stores the number of OIDs with first
    byte at most i. Thus F[255] stores the total
    number of objects.
```

```text
OID Lookup (ID: {'O', 'I', 'D', 'L'})
    The OIDs for all objects in the MIDX are stored in lexicographic
    order in this chunk.
```

```text
Object Offsets (ID: {'O', 'O', 'F', 'F'})
    Stores two 4-byte values for every object.
    1: The pack-int-id for the pack storing this object.
    2: The offset within the pack.
	If all offsets are less than 2^32, then the large offset chunk
	will not exist and offsets are stored as in IDX v1.
	If there is at least one offset value larger than 2^32-1, then
	the large offset chunk must exist, and offsets larger than
	2^31-1 must be stored in it instead. If the large offset chunk
	exists and the 31st bit is on, then removing that bit reveals
	the row in the large offsets containing the 8-byte offset of
	this object.
```

```text
[Optional] Object Large Offsets (ID: {'L', 'O', 'F', 'F'})
    8-byte offsets into large packfiles.
```

```text
[Optional] Bitmap pack order (ID: {'R', 'I', 'D', 'X'})
    A list of MIDX positions (one per object in the MIDX, num_objects in
    total, each a 4-byte unsigned integer in network byte order), sorted
    according to their relative bitmap/pseudo-pack positions.
```

트레일러:

```text
Index checksum of the above contents.
```

## multi-pack-index 역인덱스

팩 기반 역인덱스와 비슷하게, multi-pack index도 역인덱스를 생성하는 데 사용할 수 있습니다.

이 역인덱스는 오프셋, 팩 위치, 인덱스 위치를 매핑하는 대신, MIDX 안에서의 객체 위치와 MIDX가 기술하는 의사 팩(pseudo-pack) 안에서의 그 객체 위치를 매핑합니다(즉, multi-pack 역인덱스의 i번째 항목에는 의사 팩 순서로 i번째 객체의 MIDX 위치가 들어 있습니다).

이 순서들의 차이를 명확히 하기 위해 multi-pack 도달 가능성 비트맵을 생각해 보세요(아직 존재하지 않지만, 여기서 만들어 가고 있는 것입니다). 각 비트는 MIDX의 객체 하나에 대응해야 하므로, 비트 위치에서 MIDX 위치로의 효율적인 매핑이 필요합니다.

한 가지 해결책은 비트가 MIDX에 저장된 oid 정렬 인덱스에서와 같은 위치를 차지하게 하는 것입니다. 하지만 oid는 사실상 무작위이므로, 그 결과로 만들어지는 도달 가능성 비트맵에는 지역성이 없어 압축이 잘 되지 않습니다. (단일 팩 비트맵이 같은 목적에 .idx 순서가 아니라 팩 순서를 사용하는 것도 이 때문입니다.)

그래서 지역성이 훨씬 좋은(따라서 더 효율적으로 압축되는) 팩 순서를 기반으로 전체 MIDX의 순서를 정의하려고 합니다. MIDX에 있는 모든 팩을 이어 붙여 만든 의사 팩을 생각할 수 있습니다. 예를 들어 각각 10개, 15개, 20개의 객체가 있는 세 개의 팩(a, b, c)으로 된 MIDX가 있다면, 객체의 순서를 다음과 같이 상상할 수 있습니다.

```text
|a,0|a,1|...|a,9|b,0|b,1|...|b,14|c,0|c,1|...|c,19|
```

여기서 팩의 순서는 MIDX의 팩 목록으로 정의되고, 각 팩 안에서 객체의 순서는 실제 팩 파일에서의 순서와 같습니다.

팩 목록과 각 팩의 객체 수가 주어지면 그 의사 팩 순서를 단순하게 재구성할 수 있습니다(예: 팩 "a"와 "b"가 25개의 슬롯을 차지했으므로 위치 27의 객체는 (c,1)이어야 합니다). 하지만 문제가 하나 있습니다. 객체가 여러 팩에 중복될 수 있으며, 이 경우 MIDX는 객체에 대한 포인터를 하나만 저장합니다(따라서 비트맵에도 슬롯이 하나만 있어야 합니다).

호출자가 비트 위치 순서대로 객체를 읽어 중복을 직접 처리할 수도 있지만, 이는 객체 수에 비례하는 시간이 걸리며 일반적인 비트맵 조회에는 비용이 너무 큽니다. 역인덱스는 인덱스의 논리적 역이고 그 인덱스에서는 이미 중복이 제거되었으므로, 역인덱스를 만들면 이 문제가 해결됩니다. 하지만 역인덱스를 그때그때 만드는 것은 비용이 클 수 있습니다. 팩 기반 역인덱스를 위한 디스크 형식이 이미 있으므로 MIDX의 의사 팩에도 재사용하겠습니다.

의사 팩을 이루도록 MIDX의 객체는 다음과 같이 정렬됩니다. `pack`(`o`)이 MIDX가 `o`를 선택한 팩을 반환한다고 하고, (MIDX가 저장하는) 숫자 ID를 기준으로 팩의 순서를 정의합니다. `offset`(`o`)은 `pack`(`o`) 안에서 `o`의 객체 오프셋을 반환한다고 합니다. 그런 다음 `o1`과 `o2`를 다음과 같이 비교합니다.

- `pack`(`o1`)과 `pack`(`o2`) 중 하나는 선호 팩이고 다른 하나는 아니면, 선호 팩이 먼저 정렬됩니다.

    (이는 팩 재사용 메커니즘이 비트 위치 0에 있는 객체를 담은 팩을 MIDX에 물어볼 수 있으므로, MIDX 비트맵이 어떤 팩을 사용해야 하는지 결정할 수 있게 해 주는 세부 사항입니다.)

- `pack`(`o1`) ≠ `pack`(`o2`)이면 팩 ID를 기준으로 두 객체를 내림차순으로 정렬합니다.
- 그렇지 않으면 `pack`(`o1`) `= pack`(`o2`)이며, 객체는 팩 순서로 정렬됩니다(즉, `offset`(`o1`) &lt; `offset`(`o2`)일 때, 그리고 그때에만 `o1`이 `o2`보다 앞에 정렬됩니다).

요컨대 MIDX의 의사 팩은 MIDX가 저장하는 팩들의 객체를 중복 없이 이어 붙인 것으로, 객체는 팩 순서로 배치되고 팩은 MIDX 순서로 배열됩니다(선호 팩이 맨 앞에 옴).

MIDX의 역인덱스는 MIDX 자체 안의 선택적 *RIDX* 청크에 저장됩니다.

### `BTMP` 청크

비트맵된 팩 파일(Bitmapped Packfiles, `BTMP`) 청크는 multi-pack index의 도달 가능성 비트맵에 있는 객체에 대한 추가 정보를 인코딩합니다. 도달 가능성 비트맵에서 MIDX의 객체는 "의사 팩" 순서(위 참고)로 배열된다는 점을 기억하세요.

위 예에서 각각 10개, 15개, 20개의 객체가 있는 팩 "a", "b", "c"가 있다고 가정합니다. 의사 팩 순서로는 다음과 같이 배열됩니다.

```text
|a,0|a,1|...|a,9|b,0|b,1|...|b,14|c,0|c,1|...|c,19|
```

단일 팩 비트맵(또는 이와 동등하게, 선호 팩이 있는 multi-pack 도달 가능성 비트맵)으로 작업할 때 [git-pack-objects(1)](git-pack-objects.md)는 "그대로(verbatim)" 재사용을 수행합니다. 패킹 목록에 객체를 추가하는 대신 비트맵된 팩 파일이나 선호 팩 파일의 청크를 재사용하려고 시도합니다.

기존 팩의 바이트 청크를 재사용하면 그 안에 들어 있는 객체를 패킹 목록에 추가할 필요가 없으므로 메모리와 CPU 시간이 절약됩니다. 하지만 기존 팩 파일의 청크는 다음 조건이 충족될 때만 재사용할 수 있습니다.

- 청크에 호출자가 요청한 객체만 들어 있습니다(즉, 호출자가 명시적으로든 암시적으로든 요청하지 않은 객체가 들어 있지 않습니다).
- 얇지 않은(non-thin) 팩에 오프셋 델타나 참조 델타로 저장된 모든 객체의 기반 객체도 결과 팩에 포함됩니다.

`BTMP` 청크는 위에서 설명한 대로 팩 파일 집합에 대해 multi-pack 재사용을 구현하는 데 필요한 정보를 인코딩합니다. 구체적으로 `BTMP` 청크는 MIDX에 저장된 각 팩 파일 `p`에 대해 다음과 같은 세 가지 정보(모두 네트워크 바이트 순서의 32비트 부호 없는 정수)를 인코딩합니다.

`bitmap_pos`

:   multi-pack index의 도달 가능성 비트맵에서 `p`의 객체가 차지하는 (의사 팩 순서로) 첫 번째 비트 위치.

`bitmap_nr`

:   해당 팩 `p`의 객체를 인코딩하는 비트 위치의 수(`bitmap_pos`에 있는 것 포함).

예를 들어 위 예(팩 "a", "b", "c")에 해당하는 `BTMP` 청크는 다음과 같습니다.

|  | `bitmap_pos` | `bitmap_nr` |
| - | - | - |
| 팩 파일 "a" | `0` | `10` |
| 팩 파일 "b" | `10` | `15` |
| 팩 파일 "c" | `25` | `20` |

이 정보가 있으면, `BTMP` 청크를 구현하기 전에 개별 팩에서 그대로(verbatim) 팩 재사용을 수행하던 것과 같은 방식으로 각 팩 파일을 개별적으로 재사용 가능한 것으로 취급할 수 있습니다.

## 크러프트 팩(cruft pack)

크러프트 팩 기능은 도달할 수 없는 객체를 제거하는 Git의 전통적인 메커니즘에 대한 대안을 제공합니다. 이 문서는 Git의 정리(pruning) 메커니즘과, 같은 일을 하기 위해 크러프트 팩을 대신 사용하는 방법을 개괄적으로 설명합니다.

### 배경

저장소에서 도달할 수 없는 객체를 제거하기 위해 Git은 `git repack -Ad`를 제공합니다([git-repack(1)](git-repack.md) 참고). 문서를 인용하면 다음과 같습니다.

```text
[...] unreachable objects in a previous pack become loose, unpacked objects,
instead of being left in the old pack. [...] loose unreachable objects will be
pruned according to normal expiry rules with the next 'git gc' invocation.
```

도달할 수 없는 객체는 즉시 제거되지 않습니다. 곧 삭제될 객체를 참조할 수 있는 들어오는 푸시와 경쟁 상태가 될 수 있기 때문입니다. 대신 도달할 수 없는 객체는 느슨한 객체로 저장되며, 만료 기간보다 오래될 때까지 그 상태로 있다가 그 시점에 [git-prune(1)](git-prune.md)으로 제거됩니다.

객체별 mtime을 추적하려면 Git은 도달할 수 없는 이런 객체를 느슨한 상태로 저장해야 합니다. 도달할 수 없는 객체를 하나의 큰 팩에 쓴다면, (그 안에 들어 있는 객체가 다시 쓰여서) 그 팩을 갱신하거나 도달할 수 없는 객체의 새 팩을 만들 때 팩의 mtime이 업데이트되어, 그 안의 객체는 만료 기간을 결코 벗어나지 못하게 됩니다. 그래서 개별 객체의 mtime을 추적하고 모든 크러프트 객체가 한꺼번에 갱신되는 상황을 피하기 위해 객체를 느슨한 상태로 저장합니다.

저장소에 아직 유예 기간을 벗어나지 않은 도달할 수 없는 객체가 많으면 바람직하지 않은 상황이 생길 수 있습니다. `.git/objects`의 샤드에 큰 디렉터리가 있으면 저장소의 성능이 떨어질 수 있습니다. 게다가 도달할 수 없는 객체가 충분히 많으면 inode가 고갈되어 전체 시스템의 성능이 떨어질 수 있습니다. 이런 객체는 결코 패킹할 수 없어 zlib으로 압축할 수만 있고 델타 체인으로 저장할 수 없으므로, 이런 저장소는 많은 디스크 공간을 차지하는 경우가 많습니다.

### 크러프트 팩

크러프트 팩은 모든 느슨한 객체를 담은 단일 팩과 함께 객체별 mtime을 별도의 파일에 포함함으로써, 도달할 수 없는 객체를 느슨한 상태로 저장할 필요를 없앱니다.

크러프트 팩은 새 팩을 생성할 때 `git repack --cruft`가 씁니다. [git-pack-objects(1)](git-pack-objects.md)의 `--cruft` 옵션입니다. `git repack --cruft`는 전형적인 올인원(all-into-one) 다시 패킹이라는 점에 유의하세요. 즉, 결과 팩에 있는 모든 것은 도달 가능하고 그 밖의 모든 것은 도달할 수 없습니다. 팩이 쓰이고 나면 `--cruft` 옵션은 `git repack`에 이전 단계에서 패킹되지 않은 객체만 담은 또 다른 팩을 생성하도록 지시합니다(이는 도달할 수 없는 모든 객체를 함께 패킹하는 것과 같습니다). 과정은 다음과 같습니다.

1. 모든 객체를 열거하면서 (a) 유지되는 팩(kept-pack)에 들어 있지 않고 (b) mtime이 유예 기간 안에 있는 객체를 순회 시작점(tip)으로 표시합니다.
2. 이전 단계에서 모은 시작점을 기반으로 도달 가능성 순회를 수행하면서, 도중에 만나는 모든 객체를 팩에 추가합니다.
3. 객체별 타임스탬프를 기록하는 `.mtimes` 파일과 함께 팩을 씁니다.

이 모드는 크러프트 팩을 쓰라는 지시를 받았을 때 [git-repack(1)](git-repack.md)이 내부적으로 호출합니다. 중요한 점은, 메모리상의 유지되는 팩 집합이 정확히 다시 패킹할 때 삭제되지 않을 팩 집합이라는 것입니다. 다시 말해 여기에는 저장소의 도달 가능한 객체가 모두 들어 있습니다.

저장소에 이미 크러프트 팩이 있으면 `git repack --cruft`는 보통 거기에 객체를 추가하기만 합니다. 예외는 `git repack`에 `--cruft-expiration` 옵션을 지정한 경우로, 나중에 [git-gc(1)](git-gc.md)가 만료된 객체를 제거하기를 기다리는 대신 생성되는 크러프트 팩에서 만료된 객체를 생략할 수 있게 합니다.

만료된 도달할 수 없는 객체를 제거하는 일은 보통 [git-gc(1)](git-gc.md)가 담당합니다.

### 대안

이 설계에 대한 주목할 만한 대안은 다음과 같습니다.

- 객체별 mtime 데이터의 위치.

mtime 데이터의 위치와 관련하여, `.idx` 형식을 복잡하게 만들지 않기 위해 팩에 연결된 새로운 보조 파일을 사용하기로 했습니다. `.idx` 형식이 선택적 데이터 청크를 지원하게 된다면 `.mtimes` 형식을 `.idx` 자체로 통합하는 것이 합리적일 수 있습니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
