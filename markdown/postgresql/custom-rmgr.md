<!-- 원문: https://www.postgresql.org/docs/19/custom-rmgr.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 64.2. 사용자 정의 WAL 리소스 관리자 {#CUSTOM-RMGR}

이 절에서는 코어 PostgreSQL 시스템과 사용자 정의 WAL 리소스 관리자 사이의 인터페이스를 설명합니다. 사용자 정의 WAL 리소스 관리자를 사용하면 확장이 [WAL](wal.md)과 직접 통합될 수 있습니다.

확장, 특히 [테이블 접근 메서드](tableam.md)나 [인덱스 접근 메서드](indexam.md)는 복구, 복제, [논리 디코딩](logicaldecoding.md)을 위해 WAL을 사용해야 할 수 있습니다.

새 사용자 정의 WAL 리소스 관리자를 만들려면 먼저 리소스 관리자 메서드의 구현을 담은 `RmgrData` 구조체를 정의합니다. PostgreSQL 소스의 `src/backend/access/transam/README`와 `src/include/access/xlog_internal.h`를 참고하세요.

```text
/*
 * Method table for resource managers.
 *
 * This struct must be kept in sync with the PG_RMGR definition in
 * rmgr.c.
 *
 * rm_identify must return a name for the record based on xl_info (without
 * reference to the rmid). For example, XLOG_BTREE_VACUUM would be named
 * "VACUUM". rm_desc can then be called to obtain additional detail for the
 * record, if available (e.g. the last block).
 *
 * rm_mask takes as input a page modified by the resource manager and masks
 * out bits that shouldn't be flagged by wal_consistency_checking.
 *
 * RmgrTable[] is indexed by RmgrId values (see rmgrlist.h). If rm_name is
 * NULL, the corresponding RmgrTable entry is considered invalid.
 */
typedef struct RmgrData
{
    const char *rm_name;
    void        (*rm_redo) (XLogReaderState *record);
    void        (*rm_desc) (StringInfo buf, XLogReaderState *record);
    const char *(*rm_identify) (uint8 info);
    void        (*rm_startup) (void);
    void        (*rm_cleanup) (void);
    void        (*rm_mask) (char *pagedata, BlockNumber blkno);
    void        (*rm_decode) (struct LogicalDecodingContext *ctx,
                              struct XLogRecordBuffer *buf);
} RmgrData;
```

`src/test/modules/test_custom_rmgrs` 모듈에는 사용자 정의 WAL 리소스 관리자의 사용법을 보여 주는 작동하는 예제가 들어 있습니다.

그런 다음 새 리소스 관리자를 등록합니다.

```text
/*
 * Register a new custom WAL resource manager.
 *
 * Resource manager IDs must be globally unique across all extensions. Refer
 * to https://wiki.postgresql.org/wiki/CustomWALResourceManagers to reserve a
 * unique RmgrId for your extension, to avoid conflicts with other extension
 * developers. During development, use RM_EXPERIMENTAL_ID to avoid needlessly
 * reserving a new ID.
 */
extern void RegisterCustomRmgr(RmgrId rmid, const RmgrData *rmgr);
```

`RegisterCustomRmgr`은 확장 모듈의 [\_PG_init](xfunc-c.md#XFUNC-C-DYNLOAD) 함수에서 호출해야 합니다. 새 확장을 개발하는 동안에는 `rmid`에 `RM_EXPERIMENTAL_ID`를 사용하세요. 확장을 사용자에게 릴리스할 준비가 되면 [Custom WAL Resource Manager](https://wiki.postgresql.org/wiki/CustomWALResourceManagers) 페이지에서 새 리소스 관리자 ID를 예약하세요.

사용자 정의 리소스 관리자를 구현하는 확장 모듈을 [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)에 넣어 PostgreSQL 시작 초기에 로드되도록 하세요.

!!! note "Note"

    시스템에 사용자 정의 WAL 레코드가 하나라도 존재할 수 있는 한 확장은 `shared_preload_libraries`에 남아 있어야 합니다. 그렇지 않으면 PostgreSQL이 사용자 정의 WAL 레코드를 적용하거나 디코딩할 수 없게 되어 서버가 시작되지 못할 수 있습니다.
