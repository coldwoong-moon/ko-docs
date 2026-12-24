<!-- 원문: https://www.postgresql.org/docs/19/trigger-interface.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 37.3. C로 트리거 함수 작성 {#TRIGGER-INTERFACE}

이 절에서는 트리거 함수에 대한 인터페이스의 저수준 세부 사항을 설명합니다. 이 정보는 C로 트리거 함수를 작성할 때만 필요합니다. 더 높은 수준의 언어를 사용하면 이러한 세부 사항은 자동으로 처리됩니다. 대부분의 경우 C로 트리거를 작성하기 전에 절차적 언어를 사용하는 것을 고려해야 합니다. 각 절차적 언어의 문서에는 그 언어로 트리거를 작성하는 방법이 설명되어 있습니다.

트리거 함수는 "버전 1" 함수 관리자 인터페이스를 사용해야 합니다.

트리거 관리자가 함수를 호출할 때는 일반적인 인수를 전달하지 않고, `TriggerData` 구조체를 가리키는 "context" 포인터를 전달합니다. C 함수는 다음 매크로를 실행하여 트리거 관리자가 자신을 호출했는지 확인할 수 있습니다.

```text
CALLED_AS_TRIGGER(fcinfo)
```

이 매크로는 다음과 같이 확장됩니다.

```text
((fcinfo)->context != NULL && IsA((fcinfo)->context, TriggerData))
```

이것이 true를 반환하면 `fcinfo->context`를 `TriggerData *` 타입으로 캐스트하고, 가리키는 `TriggerData` 구조체를 사용해도 안전합니다. 함수는 `TriggerData` 구조체나 그것이 가리키는 데이터를 변경해서는 *안 됩니다*.

`struct TriggerData`는 `commands/trigger.h`에 다음과 같이 정의되어 있습니다.

```text
typedef struct TriggerData
{
    NodeTag          type;
    TriggerEvent     tg_event;
    Relation         tg_relation;
    HeapTuple        tg_trigtuple;
    HeapTuple        tg_newtuple;
    Trigger         *tg_trigger;
    TupleTableSlot  *tg_trigslot;
    TupleTableSlot  *tg_newslot;
    Tuplestorestate *tg_oldtable;
    Tuplestorestate *tg_newtable;
    const Bitmapset *tg_updatedcols;
} TriggerData;
```

여기서 멤버는 다음과 같이 정의됩니다.

`type`
:   항상 `T_TriggerData`입니다.

`tg_event`
:   함수가 호출된 이벤트를 설명합니다. 다음 매크로를 사용하여 `tg_event`를 검사할 수 있습니다.

    `TRIGGER_FIRED_BEFORE(tg_event)`
    :   트리거가 작업 전에 실행되었으면 true를 반환합니다.

    `TRIGGER_FIRED_AFTER(tg_event)`
    :   트리거가 작업 후에 실행되었으면 true를 반환합니다.

    `TRIGGER_FIRED_INSTEAD(tg_event)`
    :   트리거가 작업 대신 실행되었으면 true를 반환합니다.

    `TRIGGER_FIRED_FOR_ROW(tg_event)`
    :   트리거가 행 수준 이벤트에 대해 실행되었으면 true를 반환합니다.

    `TRIGGER_FIRED_FOR_STATEMENT(tg_event)`
    :   트리거가 문 수준 이벤트에 대해 실행되었으면 true를 반환합니다.

    `TRIGGER_FIRED_BY_INSERT(tg_event)`
    :   트리거가 `INSERT` 명령에 의해 실행되었으면 true를 반환합니다.

    `TRIGGER_FIRED_BY_UPDATE(tg_event)`
    :   트리거가 `UPDATE` 명령에 의해 실행되었으면 true를 반환합니다.

    `TRIGGER_FIRED_BY_DELETE(tg_event)`
    :   트리거가 `DELETE` 명령에 의해 실행되었으면 true를 반환합니다.

    `TRIGGER_FIRED_BY_TRUNCATE(tg_event)`
    :   트리거가 `TRUNCATE` 명령에 의해 실행되었으면 true를 반환합니다.

`tg_relation`
:   트리거가 실행된 릴레이션을 설명하는 구조체에 대한 포인터입니다. 이 구조체에 관한 자세한 내용은 `utils/rel.h`를 참고하세요. 가장 흥미로운 것은 `tg_relation->rd_att`(릴레이션 튜플의 디스크립터)와 `tg_relation->rd_rel->relname`(릴레이션 이름. 타입은 `char*`가 아니라 `NameData`입니다. 이름의 사본이 필요하면 `SPI_getrelname(tg_relation)`을 사용하여 `char*`를 얻으세요)입니다.

`tg_trigtuple`
:   트리거가 실행된 행에 대한 포인터입니다. 이는 삽입, 갱신, 삭제되는 행입니다. 이 트리거가 `INSERT`나 `DELETE`에 대해 실행된 경우, 행을 다른 행으로 바꾸거나(`INSERT`의 경우) 작업을 건너뛰고 싶지 않으면 함수에서 이것을 반환해야 합니다. 외부 테이블의 트리거의 경우 여기에 있는 시스템 열의 값은 지정되지 않습니다.

`tg_newtuple`
:   트리거가 `UPDATE`에 대해 실행되었으면 행의 새 버전에 대한 포인터이고, `INSERT`나 `DELETE`에 대한 것이면 `NULL`입니다. 이벤트가 `UPDATE`이고 이 행을 다른 행으로 바꾸거나 작업을 건너뛰고 싶지 않으면 함수에서 이것을 반환해야 합니다. 외부 테이블의 트리거의 경우 여기에 있는 시스템 열의 값은 지정되지 않습니다.

`tg_trigger`
:   `utils/reltrigger.h`에 다음과 같이 정의된 `Trigger` 타입의 구조체에 대한 포인터입니다.

    ```text
    typedef struct Trigger
    {
        Oid         tgoid;
        char       *tgname;
        Oid         tgfoid;
        int16       tgtype;
        char        tgenabled;
        bool        tgisinternal;
        bool        tgisclone;
        Oid         tgconstrrelid;
        Oid         tgconstrindid;
        Oid         tgconstraint;
        bool        tgdeferrable;
        bool        tginitdeferred;
        int16       tgnargs;
        int16       tgnattr;
        int16      *tgattr;
        char      **tgargs;
        char       *tgqual;
        char       *tgoldtable;
        char       *tgnewtable;
    } Trigger;
    ```

    여기서 `tgname`은 트리거의 이름이고, `tgnargs`는 `tgargs`에 있는 인수의 개수이며, `tgargs`는 `CREATE TRIGGER` 문에 지정된 인수에 대한 포인터의 배열입니다. 다른 멤버는 내부 용도로만 사용됩니다.

`tg_trigslot`
:   `tg_trigtuple`이 들어 있는 슬롯이거나, 그러한 튜플이 없으면 `NULL` 포인터입니다.

`tg_newslot`
:   `tg_newtuple`이 들어 있는 슬롯이거나, 그러한 튜플이 없으면 `NULL` 포인터입니다.

`tg_oldtable`
:   `tg_relation`이 지정하는 형식으로 된 0개 이상의 행이 들어 있는 `Tuplestorestate` 타입의 구조체에 대한 포인터이거나, `OLD TABLE` 전환 릴레이션이 없으면 `NULL` 포인터입니다.

`tg_newtable`
:   `tg_relation`이 지정하는 형식으로 된 0개 이상의 행이 들어 있는 `Tuplestorestate` 타입의 구조체에 대한 포인터이거나, `NEW TABLE` 전환 릴레이션이 없으면 `NULL` 포인터입니다.

`tg_updatedcols`
:   `UPDATE` 트리거의 경우, 트리거를 일으킨 명령이 갱신한 열을 나타내는 비트맵 집합입니다. 일반적인 트리거 함수는 이를 사용하여 변경되지 않은 열을 처리하지 않음으로써 동작을 최적화할 수 있습니다.

    예를 들어 속성 번호가 `attnum`(1부터 시작)인 열이 이 비트맵 집합의 멤버인지 확인하려면 `bms_is_member(attnum - FirstLowInvalidHeapAttributeNumber, trigdata->tg_updatedcols)`를 호출하세요.

    `UPDATE` 트리거가 아닌 트리거의 경우 `NULL`입니다.

SPI를 통해 실행한 질의가 전환 테이블을 참조할 수 있게 하려면 [SPI_register_trigger_data](https://www.postgresql.org/docs/19/spi-spi-register-trigger-data.html)를 참고하세요.

트리거 함수는 `HeapTuple` 포인터나 `NULL` 포인터를 반환해야 합니다(SQL null 값이 *아니므로* `isNull`을 true로 설정하지 마세요). 작업 대상 행을 수정하고 싶지 않으면 `tg_trigtuple`과 `tg_newtuple` 가운데 적절한 것을 반환하도록 주의하세요.
