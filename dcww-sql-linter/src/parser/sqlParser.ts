import { Parser } from 'node-sql-parser';
import { SelectAST } from '../types/ast';

const parser = new Parser();

export function parseSql(sql: string): SelectAST | null {

    try {
        return parser.astify(sql, {
            database: 'TransactSQL'
        }) as SelectAST;
    } catch (error) {
        return null;
    }
}