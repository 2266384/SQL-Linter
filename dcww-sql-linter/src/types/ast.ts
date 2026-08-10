/*
    Defines different object types
    
    Handles any mapping to deal with way the sql parse handles different objects
*/

export interface BaseAST {
	type: string;
	loc?: SourceLocation;
}

// -----------------------------------------------------------------------------
// Generic structures
// -----------------------------------------------------------------------------

export interface SourcePosition {
	line: number;
	column: number;
	offset: number;
}

export interface SourceLocation {
	start: SourcePosition;
	end: SourcePosition;
}

export interface ParsedStatement {
	ast: SqlAST;
	startOffset: number;
	endOffset: number;
}

export interface TableReference {
    db?: string | null;
    schema?: string | null;
    table?: string | null;
	as?: string | null;
	table_hint?: string | null;
	temporal_table?: string| null;
	operator?: string | null;
}

export interface ColumnReference {
	type: 'column_ref';
	table?: string | null;
	db?: string | null;
	schema?: string | null;
	column: string;
	loc?: SourceLocation;
}

// -----------------------------------------------------------------------------
// SELECT statements
// -----------------------------------------------------------------------------

export interface SelectColumn {
	expr?: ColumnReference;
	as?: string | null;
	loc?: SourceLocation;
}

/*
export interface SelectFrom {
	db?: string;
	schema?: string;
	table?: string;
	as?: string;
	table_hint?: unknown;
    temporal_table?: unknown;
	operator?: unknown;
}
*/
	
export interface SelectAST extends BaseAST {
	//with?: string | null;
	type: 'select';
	columns?: SelectColumn[];
	from?: TableReference[];
	for?: unknown;
	where?: unknown;
	groupby?: unknown;
	having?: unknown;
	top?: unknown;
	orderby?: unknown;
	limit?: unknown;
}


// -----------------------------------------------------------------------------
// UPDATE statements
// -----------------------------------------------------------------------------

export interface UpdateSet {
	column: string;
	table?: string | null;
	value: unknown;
	loc?: SourceLocation;
}

export interface UpdateAST extends BaseAST {
	//with?: string | null;
	type: 'update';
	table?: TableReference[];
	set?: UpdateSet[];
	from?: TableReference[];
	where?: unknown;
}


// -----------------------------------------------------------------------------
// DELETE statements
// -----------------------------------------------------------------------------

export interface DeleteAST extends BaseAST {
	//with?: string | null;
	type: 'delete';
	table?: TableReference[];
	from?: TableReference[];
	where?: unknown;
}


// -----------------------------------------------------------------------------
// SQL statement union
// -----------------------------------------------------------------------------

// Create a union of the different SQL types so we only need to call sqlAST when parsing the text
export type SqlAST = 
	| SelectAST 
	| UpdateAST 
	| DeleteAST;