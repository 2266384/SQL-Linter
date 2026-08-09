/*
    Defines different object types
    
    Handles any mapping to deal with way the sql parse handles different objects
*/


export interface SelectFrom {
	db?: string;
	schema?: string;
	table?: string;
	as?: string;
	table_hint?: unknown;
    temporal_table?: unknown;
	operator?: unknown;
}
	
export interface SelectColumn {
	expr?: {
		type?: string;
		column?: string;
	};
	as?: string | null;
}

export interface SelectAST {
	type: string;
	columns?: SelectColumn[];
	from?: SelectFrom[] | null;
	for?: unknown;
	where?: unknown;
	groupby?: unknown;
	having?: unknown;
	top?: unknown;
	orderby?: unknown;
	limit?: unknown;
}

export interface TableReference {
    database?: string;
    schema?: string;
    table: string;
    alias?: string;
}